"use server";

import { auth } from "@/lib/auth";
import { queryUserChats } from "@/lib/user-chats";

export const getChats = async () => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "Debes iniciar sesión para ver tus chats"
    }
  }

  try {
    const chatsResult = await queryUserChats(userId);

    return {
      ok: true,
      chats: chatsResult.rows,
    }
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al obtener los chats"
    }
  }
};
