"use client";
import "../dashboard/dashboard.css";

import { Moon, Sun, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDarkMode } from "../../hooks/useDarkMode";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const { darkMode, toggleDark } = useDarkMode();
  const router = useRouter();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  }

  return (
    <div className="app-shell">
      <div className="main-area">
        <header className="topbar">
  <p className="topbar-greeting">Olá! 👋</p>
  <div className="topbar-actions">
    <button className="theme-toggle" onClick={toggleDark} title="Alternar tema">
      {darkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
    <button className="theme-toggle" onClick={handleLogout} title="Sair">
      <LogOut size={18} />
    </button>
  </div>
</header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
