"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { getCurrentTheme, Theme } from "@/utils/theme";

// Toaster de sonner que sigue el tema de daisyUI (atributo data-theme del <html>)
export const ThemedToaster = () => {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const update = () => setTheme(getCurrentTheme());
    update();

    // Cambios hechos con ToggleThemeButton
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Cambios del tema del sistema (si el usuario nunca eligió uno)
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);

  return <Toaster theme={theme} />;
};
