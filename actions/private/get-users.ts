"use server";

import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";

const PAGE_SIZE = 20;

interface Props {
  search?: string;
  offset?: number;
}

// Busca usuarios por nombre o username, paginado. Excluye al usuario de la sesión.
export const getUsers = async ({ search = "", offset = 0 }: Props = {}) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "Debes iniciar sesión para buscar usuarios",
    };
  }

  // Escapamos los comodines de LIKE para que se busquen como texto literal
  const term = search.trim().slice(0, 50).replace(/[\\%_]/g, "\\$&");
  const safeOffset = Number.isInteger(offset) && offset > 0 ? offset : 0;

  try {
    // Pedimos uno de más para saber si hay otra página
    const response = await pool.query(
      `
      SELECT id, fullname, username, profile_picture
      FROM users
      WHERE id <> $1
        AND ($2 = '' OR username ILIKE '%' || $2 || '%' OR fullname ILIKE '%' || $2 || '%')
      ORDER BY username
      LIMIT $3 OFFSET $4
      `,
      [userId, term, PAGE_SIZE + 1, safeOffset],
    );

    return {
      ok: true,
      users: response.rows.slice(0, PAGE_SIZE),
      hasMore: response.rows.length > PAGE_SIZE,
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al obtener los usuarios",
    };
  }
};
