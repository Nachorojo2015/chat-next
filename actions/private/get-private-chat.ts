"use server";

import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/chat-access";
import { pool } from "@/lib/db";
import { PrivateChat } from "@/types/interfaces";

// Devuelve el otro usuario del chat privado, o null si el chat no existe
// o el usuario de la sesión no es parte de él. La página responde con notFound().
export const getPrivateChat = async (
  privateChatId: string,
): Promise<PrivateChat | null> => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId || !isUuid(privateChatId)) {
    return null;
  }

  try {
    const result = await pool.query(
      `
        SELECT
        u.profile_picture,
        u.fullname,
        u.username,
        u.bio
        FROM chats c
        JOIN chat_members me ON me.chat_id = c.id AND me.user_id = $2
        JOIN chat_members ch ON ch.chat_id = c.id AND ch.user_id <> $2
        JOIN users u ON ch.user_id = u.id
        WHERE c.id = $1
          AND c.type = 'private';`,
      [privateChatId, userId]
    );

    return result.rows[0] ?? null;
  } catch (error) {
    console.error(error);
    return null;
  }
};
