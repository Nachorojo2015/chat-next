"use client";

import PusherClient from "pusher-js";
import { chatChannel, userChannel } from "@/lib/pusher-channels";

let client: PusherClient | null = null;

// Se crea de forma diferida para que solo exista en el navegador (no durante SSR).
export const getPusherClient = () => {
  if (!client) {
    client = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      // Los canales de chat son privados: Pusher pide autorización a este endpoint
      channelAuthorization: {
        endpoint: "/api/pusher/auth",
        transport: "ajax",
      },
    });
  }
  return client;
};

// Varios componentes pueden usar el mismo canal a la vez (ej. la sidebar y el chat abierto).
// Llevamos un conteo para que un componente no desuscriba el canal que otro sigue usando.
const subscriptionCounts = new Map<string, number>();

const subscribe = (channelName: string) => {
  subscriptionCounts.set(
    channelName,
    (subscriptionCounts.get(channelName) ?? 0) + 1,
  );
  return getPusherClient().subscribe(channelName);
};

const unsubscribe = (channelName: string) => {
  const count = (subscriptionCounts.get(channelName) ?? 0) - 1;

  if (count > 0) {
    subscriptionCounts.set(channelName, count);
    return;
  }

  subscriptionCounts.delete(channelName);
  getPusherClient().unsubscribe(channelName);
};

export const subscribeToChat = (chatId: string) => subscribe(chatChannel(chatId));
export const unsubscribeFromChat = (chatId: string) => unsubscribe(chatChannel(chatId));

export const subscribeToUser = (userId: string) => subscribe(userChannel(userId));
export const unsubscribeFromUser = (userId: string) => unsubscribe(userChannel(userId));
