import { SunMoon } from "lucide-react";
import { useState } from "react";
import { getCurrentTheme, THEME_STORAGE_KEY } from "@/utils/theme";

export const ToggleThemeButton = () => {
  // El tema ya fue aplicado antes de pintar (script en app/layout.tsx); solo lo leemos
  const [dark, setDark] = useState(() => getCurrentTheme() === "dark");

  const toggleTheme = () => {
    const theme = dark ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    setDark(!dark);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-2 cursor-pointer w-full"
    >
      <SunMoon size={32} />
      <span>Cambiar tema</span>
      <input
        type="checkbox"
        checked={dark}
        readOnly
        tabIndex={-1}
        className="toggle ml-auto"
        aria-label="Tema oscuro"
      />
    </button>
  );
};
