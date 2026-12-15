// Nombres de canales compartidos entre servidor y cliente.
// El prefijo "private-" obliga a Pusher a pedir autorización a /api/pusher/auth antes de suscribirse.
const CHAT_CHANNEL_PREFIX = "private-chat-";
const USER_CHANNEL_PREFIX = "private-user-";

// Canal de un chat: mensajes y eventos de "escribiendo".
export const chatChannel = (chatId: string) => `${CHAT_CHANNEL_PREFIX}${chatId}`;

// Canal de un usuario: chats que se agregan o se quitan de su lista.
export const userChannel = (userId: string) => `${USER_CHANNEL_PREFIX}${userId}`;

export const chatIdFromChannel = (channelName: string) =>
  channelName.startsWith(CHAT_CHANNEL_PREFIX)
    ? channelName.slice(CHAT_CHANNEL_PREFIX.length)
    : null;

export const userIdFromChannel = (channelName: string) =>
  channelName.startsWith(USER_CHANNEL_PREFIX)
    ? channelName.slice(USER_CHANNEL_PREFIX.length)
    : null;

// Payload del evento "chat-removed" en el canal del usuario.
export interface ChatRemovedEvent {
  chatId: string;
  reason: "deleted" | "left";
  // Si después de salir puede seguir leyendo el chat (los grupos sí, con el link)
  keepAccess: boolean;
  byUserId: string;
}
