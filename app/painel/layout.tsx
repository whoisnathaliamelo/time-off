"use client";
import { useEffect, useState } from "react";
import "../dashboard/dashboard.css";

import { Moon, Sun, LogOut, KeyRound } from "lucide-react";
import AlterarSenhaModal from "./alterar-senha-modal";
import { useRouter } from "next/navigation";
import { useDarkMode } from "../../hooks/useDarkMode";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const { darkMode, toggleDark } = useDarkMode();
  const router = useRouter();
  const [nomeUsuario, setNomeUsuario] = useState("Usuário");
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);

  async function fetchUsuario() {
    try {
      const response = await fetch("/api/auth/me");

      if (!response.ok) throw new Error("Erro ao buscar usuário")

      const data = await response.json();
      setNomeUsuario(data.name)
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
    }
  }

  useEffect(() => {
    fetchUsuario()
  }, [])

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
  <p className="topbar-greeting">Olá, {nomeUsuario} 👋</p>
  <div className="topbar-actions">
    <button
      className="theme-toggle"
      onClick={() => setModalSenhaAberto(true)}
      title="Alterar senha"
    >
      <KeyRound size={18} />
    </button>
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
        
        <AlterarSenhaModal
            aberto={modalSenhaAberto}
            onFechar={() => setModalSenhaAberto(false)}
        />
      </div>
    </div>
  );
}
