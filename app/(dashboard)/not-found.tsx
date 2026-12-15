import { MessageSquareOff } from "lucide-react";
import Link from "next/link";

// Se muestra cuando un chat o grupo no existe o no tienes acceso (notFound() en las páginas).
export default function ChatNotFound() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 h-dvh gap-3 text-center p-6">
      <MessageSquareOff size={56} strokeWidth={1.5} className="opacity-60" />
      <h2 className="text-xl font-semibold">Chat no encontrado</h2>
      <p className="max-w-sm opacity-70">
        Este chat no existe, fue eliminado o no tienes acceso a él.
      </p>
      <Link href="/" className="btn btn-primary mt-2">
        Volver a mis chats
      </Link>
    </div>
  );
}
