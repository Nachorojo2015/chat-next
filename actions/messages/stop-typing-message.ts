"use server";

import { auth } from "@/lib/auth";
import { isChatMember } from "@/lib/chat-access";
import { chatChannel } from "@/lib/pusher-channels";
import { pusherServer } from "@/lib/pusher-server";

interface Params {
  chatId: string;
}

export const stopTypingMessage = async ({ chatId }: Params) => {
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

    await pusherServer.trigger(chatChannel(chatId), "stop-typing-message", {
      userId,
    });

    return {
      ok: true,
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "Error al notificar que dejaste de escribir",
    };
  }
};
