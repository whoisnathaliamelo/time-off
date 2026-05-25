// Avisa ao Next.js que este componente precisa rodar no navegador do usuário 
// (pois usa interações como cliques e hooks do React).
"use client"; 

import "./dashboard.css";
// useState guarda informações na memória do componente.
// useEffect executa uma ação assim que o componente aparece na tela.
import { useState, useEffect } from "react"; 
// Hook do Next.js para descobrir em qual URL o usuário está agora (ex: "/dashboard/equipe").
import { usePathname } from "next/navigation"; 
// O Link substitui a tag <a> do HTML para fazer a navegação ser instantânea.
import Link from "next/link"; 
// Importando ícones da biblioteca lucide-react.
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Users,
  Moon,
  Sun,
  CalendarDays,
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
  // Pega a URL atual do navegador.
  const pathname = usePathname(); 
  // Cria um estado para lembrar se o Modo Escuro está ligado ou não (começa falso).
  const [darkMode, setDarkMode] = useState(false);

  // O useEffect com "[]" no final significa: "Faça isso UMA ÚNICA VEZ, 
  // assim que a tela terminar de carregar".
  useEffect(() => {
    // Procura na memória do navegador (localStorage) se o usuário já escolheu o tema escuro antes.
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") {
      setDarkMode(true); // Atualiza o estado do React
      // Injeta um atributo direto no HTML da página para o CSS saber que deve pintar tudo de escuro.
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  // Função disparada quando o usuário clica no botão de trocar tema.
  function toggleDark() {
    const next = !darkMode; // Inverte o valor (se era falso, vira verdadeiro, e vice-versa)
    setDarkMode(next); // Atualiza a tela
    localStorage.setItem("darkMode", String(next)); // Salva a nova escolha no navegador
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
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
          <p className="topbar-greeting">Olá, Admin 👋</p>
          <button className="theme-toggle" onClick={toggleDark} title="Alternar tema">
            {/* Se darkMode for verdadeiro, mostra o ícone de Sol. Se falso, Lua. */}
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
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