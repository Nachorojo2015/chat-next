import { formatTimestampToHHMM } from "@/utils/format-timestamp-to-hhmm";
import Image from "next/image";
import clsx from "clsx";
import { ImageZoom } from "../ui/ImageZoom";
import { VideoPlayer } from "../ui/VideoPlayer";
import { Message } from "@/types/interfaces";

interface Props {
  message: Message;
  // Si el mensaje es del usuario de la sesión (burbuja a la derecha)
  isOwn: boolean;
  // Primer mensaje de una racha del mismo autor: muestra avatar y nombre
  showSender: boolean;
}

export const MessageCard = ({ message, isOwn, showSender }: Props) => {
  const {
    content,
    type,
    file_url,
    width,
    height,
    sent_at,
    sender_name,
    sender_avatar,
    sender_username,
  } = message;

  const isMedia = type === "image" || type === "video";

  return (
    <div
      className={clsx("chat", {
        "chat-end": isOwn,
        "chat-start": !isOwn,
        "pt-0": !showSender,
      })}
    >
      {/* Avatar solo en mensajes ajenos; en los siguientes de la racha dejamos el espacio */}
      {!isOwn && (
        <div className="chat-image avatar">
          <div className="w-10 rounded-full">
            {showSender && (
              <Image
                alt={sender_name}
                src={sender_avatar || "/user-default.png"}
                width={40}
                height={40}
              />
            )}
          </div>
        </div>
      )}

      {!isOwn && showSender && (
        <div className="chat-header" title={`@${sender_username}`}>
          {sender_name}
        </div>
      )}

      <div
        className={clsx("chat-bubble", {
          "chat-bubble-primary": isOwn,
          "wrap-break-word whitespace-pre-line": type === "text",
          "p-1": isMedia,
          "sm:max-w-xs": type === "image",
          "max-w-xs": type === "video",
        })}
      >
        {type === "text" && content}

        {type === "image" && (
          <ImageZoom fileUrl={file_url} width={width} height={height} />
        )}

        {type === "video" && <VideoPlayer fileUrl={file_url} />}
      </div>

      <div className="chat-footer opacity-50">
        <time className="text-xs">{formatTimestampToHHMM(sent_at)}</time>
      </div>
    </div>
  );
};
