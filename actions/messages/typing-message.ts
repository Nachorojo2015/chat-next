"use server";

import { auth } from "@/lib/auth";
import { isChatMember } from "@/lib/chat-access";
import { chatChannel } from "@/lib/pusher-channels";
import { pusherServer } from "@/lib/pusher-server";

interface Params {
  chatId: string;
}

export const typingMessage = async ({ chatId }: Params) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      message: "No autorizado",
    };
  }

  try {
    if (!(await isChatMember(chatId, userId))) {
      return {
        ok: false,
        message: "No eres miembro de este chat",
      };
    }

    // Los datos del usuario salen de la sesión, no del cliente
    await pusherServer.trigger(chatChannel(chatId), "typing-message", {
      userId,
      userImage: session.user?.profile_picture ?? null,
    });

    return {
      ok: true,
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al notificar que estás escribiendo",
    };
  }
};
