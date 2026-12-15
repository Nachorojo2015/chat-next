"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { notifyChatRemoved } from "@/lib/chat-notifications";
import { pool } from "@/lib/db";

export const deleteChat = async ({ chatId }: { chatId: string }) => {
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
      message: "El chat no existe",
    };
  }

  try {
    const membersResult = await pool.query(
      `
      SELECT c.type, ch.user_id, ch.role
      FROM chats c
      JOIN chat_members ch ON ch.chat_id = c.id
      WHERE c.id = $1
      `,
      [chatId]
    );

    const members = membersResult.rows as {
      type: "private" | "group";
      user_id: string;
      role: "member" | "owner";
    }[];

    const me = members.find((member) => member.user_id === userId);

    // Un chat privado lo puede borrar cualquiera de los dos; un grupo, solo su dueño
    if (!me || (me.type === "group" && me.role !== "owner")) {
      return {
        ok: false,
        message: "No tienes permiso para eliminar este chat",
      };
    }

    await pool.query("DELETE FROM chats WHERE id = $1", [chatId]);

    await notifyChatRemoved(
      members.map((member) => member.user_id),
      { chatId, reason: "deleted", keepAccess: false, byUserId: userId },
    );

    return {
      ok: true,
      message: "Chat eliminado",
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al eliminar el chat",
    };
  }
};
