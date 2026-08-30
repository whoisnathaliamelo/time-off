"use client";
import { useState, useEffect } from "react";
import "./dashboard.css";
import { useDarkMode } from "../../hooks/useDarkMode";
// Hook do Next.js para descobrir em qual URL o usuário está agora (ex: "/dashboard/equipe").
import { usePathname, useRouter } from "next/navigation";
// O Link substitui a tag <a> do HTML para fazer a navegação ser instantânea.
import Link from "next/link"; 
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Users,
  Moon,
  Sun,
  CalendarDays,
  LogOut, 
} from "lucide-react";

// Criamos uma lista (array) com as informações do nosso menu.
// Isso evita repetição de código no HTML lá embaixo.
const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/solicitacoes", label: "Solicitações", icon: FileText },
  { href: "/dashboard/calendario", label: "Calendário", icon: Calendar },
  { href: "/dashboard/equipe", label: "Equipe", icon: Users },
];

// O Layout recebe uma propriedade especial chamada "children" (filhos).
// O "children" é a página específica que o usuário quer ver no momento.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { darkMode, toggleDark } = useDarkMode();
  const router = useRouter();
  const [nomeUsuario, setNomeUsuario] = useState("Usuário");

    async function fetchUsuario() {
      try {
        const response = await fetch("/api/auth/me");
        if (!response.ok) {
          throw new Error("Erro ao buscar usuário");
        }
        const data = await response.json();
        setNomeUsuario(data.name);
      } catch (error) {
        console.error("Erro ao buscar usuário:", error);
      }
    }
      
    useEffect(() => {
    fetchUsuario();
    }, []); 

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
      {/* BARRA LATERAL (Sidebar) */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <CalendarDays size={22} />
          <span>TimeOff</span>
        </div>

        <nav className="sidebar-nav">
          {/* O ".map" percorre nossa lista "navItems" e cria um Link para cada item */}
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href} // O React exige uma chave única para itens gerados em lista
              href={href}
              // Aqui tem um truque: Se a URL atual (pathname) for igual ao link (href), 
              // ele adiciona a classe CSS "nav-item--active" para deixar o botão aceso.
              className={`nav-item ${pathname === href ? "nav-item--active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* ÁREA PRINCIPAL DA TELA */}
      <div className="main-area">
        {/* CABEÇALHO (Topbar) */}
        <header className="topbar">
  <p className="topbar-greeting">Olá, {nomeUsuario} 👋</p>
  <div className="topbar-actions">
    <button className="theme-toggle" onClick={toggleDark} title="Alternar tema">
      {darkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
    <button className="theme-toggle" onClick={handleLogout} title="Sair">
      <LogOut size={18} />
    </button>
  </div>
</header>

        {/* PÁGINA ATUAL */}
        <main className="page-content">
          {/* É AQUI que o Next.js injeta o conteúdo da página que o usuário clicou! */}
          {children}
        </main>
      </div>
    </div>
  );
}