"use client";
import "../dashboard/dashboard.css";

import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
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

  return (
    <div className="app-shell">
      <div className="main-area">
        <header className="topbar">
          <p className="topbar-greeting">Olá, Ana! 👋</p>
          <button className="theme-toggle" onClick={toggleDark} title="Alternar tema">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
