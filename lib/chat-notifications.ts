import { ChatRemovedEvent, userChannel } from "@/lib/pusher-channels";
import { pusherServer } from "@/lib/pusher-server";
import { queryUserChats } from "@/lib/user-chats";

// Estas funciones se llaman después de que el cambio ya quedó guardado en la base:
// nunca lanzan error, para que una falla de Pusher no haga fallar la acción.

// Avisa a cada usuario que tiene un chat nuevo en su lista (con la forma de `Chat`).
export const notifyChatAdded = async (chatId: string, userIds: string[]) => {
  await Promise.all(
    userIds.map(async (userId) => {
      try {
        const { rows } = await queryUserChats(userId, chatId);
        if (!rows[0]) return;

        await pusherServer.trigger(userChannel(userId), "chat-added", rows[0]);
      } catch (error) {
        console.error(error);
      }
    }),
  );
};

// Pusher acepta como máximo 100 canales por trigger.
const MAX_CHANNELS_PER_TRIGGER = 100;

// Avisa a los usuarios que un chat salió de su lista.
export const notifyChatRemoved = async (
  userIds: string[],
  event: ChatRemovedEvent,
) => {
  for (let i = 0; i < userIds.length; i += MAX_CHANNELS_PER_TRIGGER) {
    const channels = userIds
      .slice(i, i + MAX_CHANNELS_PER_TRIGGER)
      .map(userChannel);

    try {
      await pusherServer.trigger(channels, "chat-removed", event);
    } catch (error) {
      console.error(error);
    }
  }
};
