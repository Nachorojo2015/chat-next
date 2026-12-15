import { SearchX } from "lucide-react";
import Link from "next/link";

// 404 para cualquier ruta que no exista
export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center h-dvh gap-3 text-center p-6 bg-base-100">
      <SearchX size={56} strokeWidth={1.5} className="opacity-60" />
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <p className="max-w-sm opacity-70">
        La página que buscas no existe o fue movida.
      </p>
      <Link href="/" className="btn btn-primary mt-2">
        Ir al inicio
      </Link>
    </main>
  );
}
