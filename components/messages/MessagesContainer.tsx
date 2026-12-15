"use client";

import { getMessages } from "@/actions/messages/get-messages";
import { toast } from "sonner";
import { MessageCard } from "./MessageCard";
import { Fragment, useEffect, useRef, useState } from "react";
import { subscribeToChat, unsubscribeFromChat } from "@/lib/pusher-client";
import { Message } from "@/types/interfaces";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { formatDaySeparator, getDayKey } from "@/utils/format-day-separator";

interface Props {
  chatId: string;
}

const GROUP_WINDOW_MS = 5 * 60 * 1000;

export const MessagesContainer = ({ chatId }: Props) => {
  const { data: session } = useSession();

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<{ userId: string; userImage: string }[]>(
    [],
  );

  const messagesEndRef = useRef<HTMLUListElement>(null);

  const scrollToBottom = () => {
    const container = messagesEndRef.current;
    if (!container) return;

    container.scrollTop = container.scrollHeight;
  };

  useEffect(() => {
    const onGetMessages = async () => {
      const { ok, message, messages } = await getMessages({ chatId });

      setLoading(false);

      if (!ok) {
        return toast.error(message);
      }

      // Combinamos con los mensajes que hayan llegado por Pusher mientras se hacía el fetch
      const fetched = messages as Message[];
      setMessages((prev) => {
        const fetchedIds = new Set(fetched.map((m) => m.message_id));
        return [...fetched, ...prev.filter((m) => !fetchedIds.has(m.message_id))];
      });
    };

    if (!chatId) return;

    onGetMessages();
  }, [chatId]);

  const sessionUserId = session?.user?.id;

  // Eventos con pusher del lado del cliente
  useEffect(() => {
    if (!chatId) return;

    const channel = subscribeToChat(chatId);

    const handler = (userMessage: Message) => {
      setMessages((prev) =>
        prev.some((m) => m.message_id === userMessage.message_id)
          ? prev
          : [...prev, userMessage],
      );
      // Si mandó el mensaje, ya no está escribiendo
      setUsers((prev) => prev.filter((u) => u.userId !== userMessage.sender_id));
    };

    const handleTyping = (userData: { userId: string; userImage: string }) => {
      if (sessionUserId === userData.userId) return;

      setUsers((prev) =>
        prev.some((u) => u.userId === userData.userId)
          ? prev
          : [...prev, userData],
      );
    };

    const handleStopTyping = (userData: { userId: string }) => {
      setUsers((prev) => prev.filter((u) => u.userId !== userData.userId));
    };

    channel.bind("send-message", handler);
    channel.bind("typing-message", handleTyping);
    channel.bind("stop-typing-message", handleStopTyping);

    return () => {
      channel.unbind("send-message", handler);
      channel.unbind("typing-message", handleTyping);
      channel.unbind("stop-typing-message", handleStopTyping);
      unsubscribeFromChat(chatId);
    };
  }, [chatId, sessionUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="relative flex flex-1">
      <ul
        ref={messagesEndRef}
        className="overflow-y-auto overflow-x-hidden absolute h-full w-full scrollbar-transparent flex flex-col p-2"
      >
        {messages.map((message, index) => {
          const prev = messages[index - 1];

          const isNewDay =
            !prev || getDayKey(prev.sent_at) !== getDayKey(message.sent_at);

          // Mensajes seguidos del mismo autor (mismo día, < 5 min) se agrupan sin repetir avatar/nombre
          const isContinuation =
            !isNewDay &&
            prev.sender_id === message.sender_id &&
            new Date(message.sent_at).getTime() -
              new Date(prev.sent_at).getTime() <
              GROUP_WINDOW_MS;

          return (
            <Fragment key={message.message_id}>
              {isNewDay && (
                <li className="divider text-xs opacity-70 my-2">
                  {formatDaySeparator(message.sent_at)}
                </li>
              )}
              <li>
                <MessageCard
                  message={message}
                  isOwn={message.sender_id === sessionUserId}
                  showSender={!isContinuation}
                />
              </li>
            </Fragment>
          );
        })}

        {loading && (
          <li className="m-auto">
            <span className="loading loading-dots loading-md"></span>
          </li>
        )}

        {!loading && messages.length === 0 && (
          <li className="m-auto text-sm opacity-60">
            Todavía no hay mensajes. ¡Saluda!
          </li>
        )}

        {users.map((u) => (
          <li className="flex items-center gap-3 mt-1" key={u.userId}>
            <Image alt="Escribiendo" width={32} height={32} src={u.userImage || "/user-default.png"} className="w-8 h-8 rounded-full object-cover" />
            <div className="bg-base-300 px-5 py-1 rounded-full">
              <span className="loading loading-dots loading-sm"></span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
