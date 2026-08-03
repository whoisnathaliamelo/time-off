"use client";
import "../dashboard-content.css";
import { useEffect, useState } from "react";

import GanttChart, { type Evento } from "../../../components/GanttChart";

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export default function CalendarioPage() {
  // --- estados ---
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    buscarEventos();
  }, []);

  async function buscarEventos() {
    setCarregando(true);
    try {
      const res = await fetch("/api/auth/eventos");
      const data = await res.json();
      setEventos(data.eventos);
    } catch {
      console.error("Erro ao carregar eventos.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Calendário da Equipe</h1>
      {carregando ? (
        <p>Carregando...</p>
      ) : (
        <GanttChart eventos={eventos} />
      )}
    </div>
  );
}
