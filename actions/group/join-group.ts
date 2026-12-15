"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { notifyChatAdded } from "@/lib/chat-notifications";
import { pool } from "@/lib/db";

export const joinGroup = async (id: string) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "Debes iniciar sesión para unirte a este grupo",
    }
  }

  if (!isUuid(id)) {
    return {
      ok: false,
      message: "El grupo no existe",
    };
  }

  try {
    // Se puede entrar a cualquier grupo (público o por link si es privado),
    // pero nunca a un chat 1:1 ajeno
    const groupPool = await pool.query(
      `
      SELECT ch.user_id AS member_id
      FROM chats c
      LEFT JOIN chat_members ch ON ch.chat_id = c.id AND ch.user_id = $2
      WHERE c.id = $1 AND c.type = 'group'
      `,
      [id, userId]
    );

    const group = groupPool.rows[0];

    if (!group) {
      return {
        ok: false,
        message: "El grupo no existe",
      };
    }

    if (group.member_id) {
      return {
        ok: false,
        message: "Ya te uniste a este grupo",
      };
    }

    await pool.query(
      "INSERT INTO chat_members (chat_id, user_id) VALUES ($1, $2)",
      [id, userId]
    );

    await notifyChatAdded(id, [userId]);

    return {
      ok: true,
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al unirse al grupo",
    };
  }
};
