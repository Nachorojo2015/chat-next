import { MessagesSquare } from "lucide-react";

// En mobile la lista de chats ocupa toda la pantalla; este panel solo se ve en escritorio.
export default function ChatPage() {
  return (
    <div className="hidden xl:flex flex-col items-center justify-center flex-1 gap-3 text-center p-6 text-base-content/60">
      <MessagesSquare size={56} strokeWidth={1.5} />
      <h2 className="text-xl font-semibold text-base-content">Chat Next</h2>
      <p className="max-w-sm">
        Selecciona un chat de la lista para empezar a conversar, o crea uno
        nuevo desde el botón <span className="font-semibold">+</span>.
      </p>
    </div>
  );
}
