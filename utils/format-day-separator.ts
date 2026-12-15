// Clave para comparar si dos mensajes son del mismo día (en la zona horaria local)
export const getDayKey = (timestamp: Date) => new Date(timestamp).toDateString();

// Texto del separador de fecha entre mensajes: "Hoy", "Ayer" o "12 de diciembre" (+ año si no es el actual)
export const formatDaySeparator = (timestamp: Date) => {
  const date = new Date(timestamp);
  const today = new Date();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Hoy";
  if (date.toDateString() === yesterday.toDateString()) return "Ayer";

  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    ...(date.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
};
