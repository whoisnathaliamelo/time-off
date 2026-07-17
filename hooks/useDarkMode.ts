import { useState, useEffect } from "react";

/**
 * Hook que gerencia o dark mode com persistência em localStorage.
 * Substitui o código duplicado em dashboard/layout.tsx e painel/layout.tsx.
 */
export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") {
      setDarkMode(true);
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  function toggleDark() {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("darkMode", String(next));
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
  }

  return { darkMode, toggleDark };
}
