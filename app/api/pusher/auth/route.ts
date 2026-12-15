import { auth } from "@/lib/auth";
import { canReadChat } from "@/lib/chat-access";
import { chatIdFromChannel, userIdFromChannel } from "@/lib/pusher-channels";
import { pusherServer } from "@/lib/pusher-server";

// pusher-js llama a este endpoint antes de suscribirse a un canal "private-*".
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return new Response("No autorizado", { status: 401 });
  }

  try {
    const form = await request.formData();
    const socketId = form.get("socket_id");
    const channelName = form.get("channel_name");

    if (typeof socketId !== "string" || typeof channelName !== "string") {
      return new Response("Solicitud inválida", { status: 400 });
    }

    // Canal de usuario: solo puede suscribirse el propio usuario
    const channelUserId = userIdFromChannel(channelName);

    if (channelUserId !== null) {
      if (channelUserId !== userId) {
        return new Response("No tienes acceso a este canal", { status: 403 });
      }

      return Response.json(pusherServer.authorizeChannel(socketId, channelName));
    }

    // Canal de chat: miembros, o cualquiera si es un grupo público
    const chatId = chatIdFromChannel(channelName);

    if (!chatId || !(await canReadChat(chatId, userId))) {
      return new Response("No tienes acceso a este chat", { status: 403 });
    }

    return Response.json(pusherServer.authorizeChannel(socketId, channelName));
  } catch (error) {
    console.error(error);
    return new Response("Error al autorizar el canal", { status: 500 });
  }
}
