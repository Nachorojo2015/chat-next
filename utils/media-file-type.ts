// Tipos de archivo permitidos (coinciden con el `accept` de MediaFileMessage).
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const VIDEO_TYPES = ["video/mp4"];

// Devuelve "image" / "video" según el tipo MIME del archivo, o null si no está permitido.
export const getMediaFileType = (file: File): "image" | "video" | null => {
  if (IMAGE_TYPES.includes(file.type)) return "image";
  if (VIDEO_TYPES.includes(file.type)) return "video";
  return null;
};

export const isAllowedImage = (file: File) => getMediaFileType(file) === "image";
