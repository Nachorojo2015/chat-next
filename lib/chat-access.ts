import { pool } from "@/lib/db";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string) => UUID_REGEX.test(value);

// Puede escribir (mandar mensajes, eventos de "escribiendo") solo un miembro del chat.
export const isChatMember = async (chatId: string, userId: string) => {
  if (!isUuid(chatId)) return false;

  const result = await pool.query(
    "SELECT 1 FROM chat_members WHERE chat_id = $1 AND user_id = $2",
    [chatId, userId],
  );

  return (result.rowCount ?? 0) > 0;
};

// Puede leer un miembro del chat, o cualquier usuario si es un grupo.
// Los grupos privados no aparecen en la lista de grupos, pero se puede entrar con su link;
// los chats 1:1 son solo para sus dos miembros.
export const canReadChat = async (chatId: string, userId: string) => {
  if (!isUuid(chatId)) return false;

  const result = await pool.query(
    `
    SELECT 1
    FROM chats c
    LEFT JOIN chat_members ch ON ch.chat_id = c.id AND ch.user_id = $2
    WHERE c.id = $1
      AND (ch.user_id IS NOT NULL OR c.type = 'group')
    `,
    [chatId, userId],
  );

  return (result.rowCount ?? 0) > 0;
};
