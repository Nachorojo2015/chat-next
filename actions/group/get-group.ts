"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { pool } from "@/lib/db";
import { Group } from "@/types/interfaces";

// Devuelve null si el id no corresponde a un grupo. La página responde con notFound().
// Los grupos privados se pueden ver con el link (solo no aparecen en la lista de grupos).
export const getGroup = async ({
  chatId,
}: {
  chatId: string;
}): Promise<Group | null> => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId || !isUuid(chatId)) {
    return null;
  }

  try {
    const response = await pool.query(
      `
      SELECT
      c.title,
      c.picture,
      c.is_public,
      c.description,
      (SELECT COUNT(*) FROM chat_members WHERE chat_id = c.id) AS quantity_members,
      ch.role
      FROM chats c
      LEFT JOIN chat_members ch ON c.id = ch.chat_id AND ch.user_id = $2
      WHERE c.id = $1
        AND c.type = 'group'
    `,
      [chatId, userId]
    );

    return response.rows[0] ?? null;
  } catch (error) {
    console.error(error);
    return null;
  }
};
