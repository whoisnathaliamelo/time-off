"use client";
import "./painel-home.css";
import "../dashboard/dashboard-content.css";

import { useState } from "react";
import { CalendarPlus, Clock } from "lucide-react";
import SolicitacaoFeriasModal, {
  type DadosSolicitacao,
} from "./solicitacao-ferias-modal";
import GanttChart, { type Evento } from "../../components/GanttChart";

// ============================================================
// TIPOS
// ============================================================

type Evento = {
  id: number;
  nome: string;
  departamento: string;
  tipo: "Férias" | "Folga";
  inicio: string;
  fim: string;
};

type StatusSolicitacao = "Pendente" | "Aprovada" | "Recusada";

type Solicitacao = {
  id: number;
  tipo: "Férias" | "Folga";
  inicio: string;   // "DD/MM/YYYY"
  fim: string;      // "DD/MM/YYYY"
  dias: number;
  status: StatusSolicitacao;
  enviadaEm: string;
};

// ============================================================
// DADOS MOCKADOS
// ============================================================

// TODO: buscar saldo de férias via GET /api/funcionario/saldo quando a API estiver pronta

// GET /api/eventos?status=aprovada
const eventosMock: Evento[] = [
  { id: 1, nome: "Camila Ramos",   departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-07-15", fim: "2026-07-28" },
  { id: 2, nome: "Pedro Alves",    departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-07-01", fim: "2026-07-15" },
  { id: 3, nome: "Fernanda Lima",  departamento: "QA",              tipo: "Folga",  inicio: "2026-07-10", fim: "2026-07-10" },
  { id: 4, nome: "Ana Silva",      departamento: "QA",              tipo: "Folga",  inicio: "2026-07-22", fim: "2026-07-22" },
  { id: 5, nome: "Lucas Oliveira", departamento: "Design",          tipo: "Férias", inicio: "2026-08-04", fim: "2026-08-18" },
  { id: 6, nome: "Sofia Mendes",   departamento: "Design",          tipo: "Férias", inicio: "2026-07-07", fim: "2026-07-18" },
  { id: 7, nome: "Ricardo Souza",  departamento: "Desenvolvimento", tipo: "Férias", inicio: "2026-06-20", fim: "2026-07-03" },
];

// GET /api/minhas-solicitacoes (do funcionário logado)
const solicitacoesMock: Solicitacao[] = [
  { id: 1, tipo: "Férias", inicio: "15/07/2026", fim: "28/07/2026", dias: 14, status: "Pendente",  enviadaEm: "01/07/2026" },
  { id: 2, tipo: "Folga",  inicio: "10/06/2026", fim: "10/06/2026", dias: 1,  status: "Aprovada",  enviadaEm: "25/05/2026" },
  { id: 3, tipo: "Férias", inicio: "02/01/2026", fim: "10/01/2026", dias: 9,  status: "Recusada",  enviadaEm: "15/12/2025" },
];

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function PainelPage() {
  const hoje = new Date();

  // Estado do modal
  const [modalAberto, setModalAberto] = useState(false);

  function handleEnviarSolicitacao(dados: DadosSolicitacao) {
    // TODO: POST /api/solicitacoes
    console.log("Solicitação enviada:", dados);
    setModalAberto(false);
  }

  // Solicitações pendentes do funcionário
  const solicitacoesPendentes = solicitacoesMock.filter(s => s.status === "Pendente");

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Meu Painel</h1>

      {/* ======================================================
          SEÇÃO 1 — Solicitar Férias
      ====================================================== */}

      <div className="painel-quick-actions">
        <button
          id="btn-solicitar-ferias"
          className="btn-quick-action"
          onClick={() => setModalAberto(true)}
        >
          <CalendarPlus size={18} />
          Solicitar Férias
        </button>
      </div>

      {/* ======================================================
          SEÇÃO 2 — Gantt da equipe
      ====================================================== */}
      <GanttChart eventos={eventosMock} />

      {/* ======================================================
          SEÇÃO 3 — Solicitações pendentes
      ====================================================== */}
      <div className="card">
        <h2 className="card-title">
          <Clock size={16} style={{ display: "inline", marginRight: 6 }} />
          Minhas Solicitações Pendentes
        </h2>

        {solicitacoesPendentes.length === 0 ? (
          <p className="empty-state">Nenhuma solicitação pendente no momento.</p>
        ) : (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Período</th>
                <th>Dias</th>
                <th>Enviada em</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {solicitacoesPendentes.map(s => (
                <tr key={s.id}>
                  <td>{s.tipo}</td>
                  <td>{s.inicio} → {s.fim}</td>
                  <td>{s.dias}</td>
                  <td>{s.enviadaEm}</td>
                  <td>
                    <span className="badge badge--pending">{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      <SolicitacaoFeriasModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onEnviar={handleEnviarSolicitacao}
      />
    </div>
  );
}
