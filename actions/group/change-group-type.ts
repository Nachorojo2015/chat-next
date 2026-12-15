"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { pool } from "@/lib/db";

interface Props {
  chatId: string;
  groupType: boolean;
}

export const changeGroupType = async ({ chatId, groupType }: Props) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "Debes iniciar sesión para cambiar el tipo de tu grupo",
    };
  }

  if (!isUuid(chatId) || typeof groupType !== "boolean") {
    return {
      ok: false,
      message: "Datos inválidos",
    };
  }

  try {
    // Solo el dueño del grupo puede cambiar si es público o privado
    const result = await pool.query(
      `
    UPDATE chats c
    SET is_public = $1
    FROM chat_members ch
    WHERE c.id = $2
      AND c.type = 'group'
      AND ch.chat_id = c.id
      AND ch.user_id = $3
      AND ch.role = 'owner'
    `,
      [groupType, chatId, userId]
    );

    if (!result.rowCount) {
      return {
        ok: false,
        message: "Solo el dueño del grupo puede cambiar su tipo",
      };
    }

    return {
      ok: true,
      message: "Grupo actualizado",
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al cambiar el tipo de grupo",
    };
  }
};
