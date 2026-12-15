import { Chat } from "@/types/interfaces";
import { formatLastMessageChatTime } from "@/utils/format-last-message-chat-time";
import clsx from "clsx";
import { Image as ImageIcon, Users, Video } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const ChatCard = ({
  id,
  title,
  content,
  picture,
  type: typeChat,
  sent_at,
  message_type,
  other_fullname,
  other_profile_picture,
  fullname,
  username,
}: Chat) => {
  const { data: session } = useSession();

  const location = usePathname();
  const isActive = location.split("/").pop() === id;

  const isGroup = typeChat === "group";

  const href = isGroup ? `/g/${id}` : `/p/${id}`;
  const name = isGroup ? title : other_fullname;
  const image = isGroup
    ? picture || "/group-default.png"
    : other_profile_picture || "/user-default.png";

  // Prefijo del autor: "Tú" si lo mandé yo; en grupos, el nombre de quien lo mandó
  const isMine = Boolean(username) && session?.user?.username === username;
  const author = isMine ? "Tú" : isGroup ? fullname : null;

  return (
    <Link
      href={href}
      className={clsx("flex items-center gap-3 p-2 rounded-lg transition", {
        "bg-base-300": isActive,
        "hover:bg-base-300": !isActive,
      })}
    >
      <Image
        src={image}
        alt={name ?? "chat"}
        width={48}
        height={48}
        className="w-12 h-12 shrink-0 object-cover rounded-full"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium truncate flex-1">{name}</p>
          <span className="text-xs opacity-60 shrink-0">
            {formatLastMessageChatTime(sent_at)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm opacity-70">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            {author && message_type && (
              <span className="shrink-0">{author}:</span>
            )}

            {/* Tipos de mensaje */}
            {message_type === "image" && (
              <>
                <ImageIcon size={16} className="shrink-0" />
                <span>Imagen</span>
              </>
            )}

            {message_type === "video" && (
              <>
                <Video size={16} className="shrink-0" />
                <span>Video</span>
              </>
            )}

            {message_type === "text" && (
              <span className="truncate">{content}</span>
            )}

            {!message_type && <span className="italic">Sin mensajes</span>}
          </div>

          {isGroup && (
            <Users size={16} className="shrink-0" aria-label="Grupo" />
          )}
        </div>
      </div>
    </Link>
  );
};
