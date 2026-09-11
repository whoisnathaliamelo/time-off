"use client";
import { useState, useEffect } from "react";
import "./dashboard.css";
import { useDarkMode } from "../../hooks/useDarkMode";
import { usePathname, useRouter } from "next/navigation";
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

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/solicitacoes", label: "Solicitações", icon: FileText },
  { href: "/dashboard/calendario", label: "Calendário", icon: Calendar },
  { href: "/dashboard/equipe", label: "Equipe", icon: Users },
];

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

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}