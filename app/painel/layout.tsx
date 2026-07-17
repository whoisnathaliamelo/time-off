"use client";
import "../dashboard/dashboard.css";

import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "../../hooks/useDarkMode";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const { darkMode, toggleDark } = useDarkMode();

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
