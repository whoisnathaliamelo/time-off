"use client";
import "../dashboard-content.css";

import GanttChart, { type Evento } from "../../../components/GanttChart";

// ============================================================
// DADOS MOCKADOS — substitua por fetch() quando tiver a API
// GET /api/eventos?status=aprovada
// ============================================================

const eventosMock: Evento[] = [
  { id: 1, nome: "Camila Ramos",    departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-07-15", fim: "2026-07-28" },
  { id: 2, nome: "Pedro Alves",     departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-07-01", fim: "2026-07-15" },
  { id: 3, nome: "Fernanda Lima",   departamento: "QA",              tipo: "Folga",  inicio: "2026-07-10", fim: "2026-07-10" },
  { id: 4, nome: "Ana Silva",       departamento: "QA",              tipo: "Folga",  inicio: "2026-07-22", fim: "2026-07-22" },
  { id: 5, nome: "Lucas Oliveira",  departamento: "Design",          tipo: "Férias", inicio: "2026-08-04", fim: "2026-08-18" },
  { id: 6, nome: "Mariana Torres",  departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-08-10", fim: "2026-08-24" },
  { id: 7, nome: "Bruno Farias",    departamento: "QA",              tipo: "Folga",  inicio: "2026-06-25", fim: "2026-06-25" },
  { id: 8, nome: "Ricardo Souza",   departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-06-20", fim: "2026-07-03" },
  { id: 9, nome: "Sofia Mendes",    departamento: "Design",          tipo: "Férias", inicio: "2026-07-07", fim: "2026-07-18" },
];

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function CalendarioPage() {
  return (
    <div>
      <h1 className="page-title">Calendário da Equipe</h1>
      <GanttChart eventos={eventosMock} />
    </div>
  );
}
