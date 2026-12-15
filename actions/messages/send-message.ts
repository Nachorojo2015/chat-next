"use server";

import { auth } from "@/lib/auth";
import { uploadImageOrVideo } from "@/utils/upload-image-or-video";
import { pool } from "@/lib/db";
import { pusherServer } from "@/lib/pusher-server";
import { chatChannel } from "@/lib/pusher-channels";
import { isChatMember } from "@/lib/chat-access";
import { getMediaFileType } from "@/utils/media-file-type";

interface Props {
  chatId: string;
  content: string | null;
  type: string;
  file: File | null;
}

const MAX_CONTENT_LENGTH = 4000;

export const sendMessage = async ({ chatId, content, type, file }: Props) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "No autorizado",
    };
  }

  // El tipo del mensaje lo decide el servidor: según el archivo, o "text" si no hay archivo
  const messageType = file ? getMediaFileType(file) : "text";

  if (!messageType) {
    return {
      ok: false,
      message: "Tipo de archivo no permitido. Usa JPG, PNG, GIF, WEBP o MP4",
    };
  }

  if (file && type !== messageType) {
    return {
      ok: false,
      message: "El tipo del mensaje no coincide con el archivo",
    };
  }

  if (!file && !content?.trim()) {
    return {
      ok: false,
      message: "El mensaje no puede estar vacío",
    };
  }

  if (content && content.length > MAX_CONTENT_LENGTH) {
    return {
      ok: false,
      message: `El mensaje no puede superar los ${MAX_CONTENT_LENGTH} caracteres`,
    };
  }

  try {
    if (!(await isChatMember(chatId, userId))) {
      return {
        ok: false,
        message: "No eres miembro de este chat",
      };
    }

    let pictureUrl: string | null = null;
    let imageWidth: number | null = null;
    let imageHeight: number | null = null;

    if (file) {
      const { url, width, height } = await uploadImageOrVideo({ mediaFile: file });
      pictureUrl = url;
      imageWidth = width;
      imageHeight = height;
    }

    const response = await pool.query(
    `
    INSERT INTO messages (chat_id, sender_id, content, type, file_url, width, height)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, sent_at`,
    [chatId, userId, content, messageType, pictureUrl, imageWidth, imageHeight]
    );

    if (!response.rowCount) {
      return {
        ok: false,
        message: "Error al enviar el mensaje",
      };
    }

    // El mensaje ya quedó guardado: si falla Pusher no devolvemos error,
    // para que el usuario no lo reenvíe y quede duplicado.
    try {
      await pusherServer.trigger(chatChannel(chatId), "send-message", {
        chat_id: chatId,
        message_id: response.rows[0].id,
        content: content,
        type: messageType,
        file_url: pictureUrl,
        width: imageWidth,
        height: imageHeight,
        sent_at: response.rows[0].sent_at,
        sender_id: userId,
        sender_name: session.user?.fullname,
        sender_avatar: session.user?.profile_picture,
        sender_username: session.user?.username,
      });
    } catch (error) {
      console.error(error);
    }

    return {
      ok: true,
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al enviar el mensaje",
    };
  }
};
