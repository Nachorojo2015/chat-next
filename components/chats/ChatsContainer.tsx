"use client";

import { useEffect, useRef, useState } from "react";
import { ChatCard } from "./ChatCard";
import { getChats } from "@/actions/chats/get-chats";
import {
  subscribeToChat,
  subscribeToUser,
  unsubscribeFromChat,
  unsubscribeFromUser,
} from "@/lib/pusher-client";
import { ChatRemovedEvent } from "@/lib/pusher-channels";
import { toast } from "sonner";
import { Chat, LastMessage } from "@/types/interfaces";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";

// Más recientes primero; los chats sin mensajes van al final
const sortChats = (chats: Chat[]) =>
  [...chats].sort((a, b) => {
    if (!a.sent_at) return 1;
    if (!b.sent_at) return -1;

    return new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime();
  });

export const ChatsContainer = () => {
  const { data: session } = useSession();
  const sessionUserId = session?.user?.id;

  const router = useRouter();
  const pathname = usePathname();

  // Ref para leer la ruta actual dentro del handler sin re-suscribirse al navegar
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const [chats, setChats] = useState<Chat[]>([]);

  const [loader, setLoader] = useState(true);

  useEffect(() => {
    const getUserChats = async () => {
      const { ok, message, chats } = await getChats();

      setLoader(false);

      if (!ok) {
        return toast.error(message);
      }

      // Combinamos con chats que hayan llegado por Pusher mientras se hacía el fetch
      const fetched = chats as Chat[];
      setChats((prev) => {
        const fetchedIds = new Set(fetched.map((chat) => chat.id));
        return sortChats([
          ...fetched,
          ...prev.filter((chat) => !fetchedIds.has(chat.id)),
        ]);
      });
    };

    getUserChats();
  }, []);

  // Canal del usuario: chats que se agregan o se quitan de su lista
  useEffect(() => {
    if (!sessionUserId) return;

    const channel = subscribeToUser(sessionUserId);

    const handleChatAdded = (newChat: Chat) => {
      setChats((prev) =>
        prev.some((chat) => chat.id === newChat.id)
          ? prev
          : sortChats([...prev, newChat]),
      );
    };

    const handleChatRemoved = ({
      chatId,
      reason,
      keepAccess,
      byUserId,
    }: ChatRemovedEvent) => {
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));

      // Si estaba viendo ese chat y ya no puede leerlo, lo sacamos de la página
      const isViewingChat = pathnameRef.current?.endsWith(`/${chatId}`);
      if (!isViewingChat || keepAccess) return;

      router.push("/");

      if (reason === "deleted" && byUserId !== sessionUserId) {
        toast.info("Este chat fue eliminado");
      }
    };

    channel.bind("chat-added", handleChatAdded);
    channel.bind("chat-removed", handleChatRemoved);

    return () => {
      channel.unbind("chat-added", handleChatAdded);
      channel.unbind("chat-removed", handleChatRemoved);
      unsubscribeFromUser(sessionUserId);
    };
  }, [sessionUserId, router]);

  // Solo cambia cuando se agregan/quitan chats, no con cada mensaje nuevo ni al reordenarse
  const chatIds = chats
    .map((chat) => chat.id)
    .sort()
    .join(",");

  useEffect(() => {
    if (!chatIds) return;

    const ids = chatIds.split(",");

    const handler = (userMessage: LastMessage) => {
      setChats((prevChats) =>
        sortChats(
          prevChats.map((chat) => {
            if (chat.id === userMessage.chat_id) {
              return {
                ...chat,
                content: userMessage.content,
                message_type: userMessage.type,
                sent_at: userMessage.sent_at,
                username: userMessage.sender_username,
                fullname: userMessage.sender_name,
              };
            }
            return chat;
          }),
        ),
      );
    };

    const channels = ids.map((id) => {
      const channel = subscribeToChat(id);
      channel.bind("send-message", handler);
      return { id, channel };
    });

    return () => {
      channels.forEach(({ id, channel }) => {
        channel.unbind("send-message", handler);
        unsubscribeFromChat(id);
      });
    };
  }, [chatIds]);

  return (
    <div className="relative flex flex-1">
      <ul className="overflow-y-auto scrollbar-transparent p-3 overflow-x-hidden absolute h-full w-full">
        {loader ? (
          <div className="grid place-content-center h-full">
            <span className="loading loading-dots loading-md"></span>
          </div>
        ) : (
          <div className="grid grid-cols-1 place-content-center gap-y-1">
            {chats.map((chat) => (
              <ChatCard key={chat.id} {...chat} />
            ))}

            {chats.length === 0 && (
              <p className="text-center text-sm opacity-70 mt-6 px-4">
                Todavía no tienes chats. Usa el botón{" "}
                <span className="font-semibold">+</span> para crear un grupo o
                iniciar un chat privado.
              </p>
            )}
          </div>
        )}
      </ul>
    </div>
  );
};
