"use client";

// Importamos o CSS do dashboard para reutilizar:
// - Variáveis de tema (:root, [data-theme="dark"])
// - Classes de layout (.app-shell, .sidebar, .topbar, etc.)
import "../dashboard/dashboard.css";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Calendar,
  FileText,
  Moon,
  Sun,
  CalendarDays,
} from "lucide-react";

const navItems = [
  { href: "/painel", label: "Início", icon: Home },
  { href: "/painel/calendario", label: "Calendário", icon: Calendar },
  { href: "/painel/solicitacoes", label: "Minhas Solicitações", icon: FileText },
];

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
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
      <aside className="sidebar">
        <div className="sidebar-logo">
          <CalendarDays size={22} />
          <span>TimeOff</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item ${pathname === href ? "nav-item--active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>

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
