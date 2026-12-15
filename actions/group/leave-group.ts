"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { notifyChatRemoved } from "@/lib/chat-notifications";
import { pool } from "@/lib/db";

export const leaveGroup = async ({ chatId }: { chatId: string }) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "No autorizado",
    };
  }

  if (!isUuid(chatId)) {
    return {
      ok: false,
      message: "No eres miembro de este grupo",
    };
  }

  try {
    const result = await pool.query(
      `
      DELETE FROM chat_members ch
      USING chats c
      WHERE c.id = ch.chat_id
        AND c.type = 'group'
        AND ch.user_id = $1
        AND ch.chat_id = $2
      `,
      [userId, chatId]
    );

    if (!result.rowCount) {
      return {
        ok: false,
        message: "No eres miembro de este grupo",
      };
    }

    await notifyChatRemoved([userId], {
      chatId,
      reason: "left",
      // Cualquier grupo se puede seguir viendo con el link después de salir
      keepAccess: true,
      byUserId: userId,
    });

    return {
      ok: true,
      message: "Abandonaste el grupo",
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al salir del grupo",
    };
  }
};
