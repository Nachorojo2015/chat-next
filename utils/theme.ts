export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

// Tema actual: el guardado por el usuario, o el del sistema si nunca eligió uno.
export const getCurrentTheme = (): Theme => {
  if (typeof window === "undefined") return "light";

  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

// Script que corre antes de pintar la página (ver app/layout.tsx) para evitar el
// "parpadeo" del tema claro cuando el usuario eligió el oscuro.
export const themeInitScript = `
try {
  var t = localStorage.getItem("${THEME_STORAGE_KEY}");
  if (t === "dark" || t === "light") document.documentElement.setAttribute("data-theme", t);
} catch (e) {}
`;
