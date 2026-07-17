"use client";
import "./painel-home.css";
import "../dashboard/dashboard-content.css";
import "../dashboard/calendario/calendario.css";

import { useState, useMemo } from "react";
import {
  CalendarPlus, CalendarCheck, CalendarClock,
  ChevronLeft, ChevronRight, Clock,
} from "lucide-react";
import SolicitacaoFeriasModal, {
  type DadosSolicitacao,
} from "./solicitacao-ferias-modal";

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

const saldoFerias = {
  totalAnual: 30,
  diasUsados: 16,
  diasDisponiveis: 14,
};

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
// CONSTANTES DO GANTT
// ============================================================

const MESES = [
  "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
  "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro",
];

// ============================================================
// HELPERS DO GANTT
// ============================================================

function diasNoMes(ano: number, mes: number): number {
  return new Date(ano, mes + 1, 0).getDate();
}

function ehFimDeSemana(ano: number, mes: number, dia: number): boolean {
  const dow = new Date(ano, mes, dia).getDay();
  return dow === 0 || dow === 6;
}

function formatarData(dataStr: string): string {
  const [ano, mes, dia] = dataStr.split("-");
  return `${dia}/${mes}/${ano}`;
}

function calcularBarra(
  evento: Evento,
  ano: number,
  mes: number,
  totalDias: number
): { left: number; width: number } | null {
  const inicioMes    = new Date(ano, mes, 1);
  const fimMes       = new Date(ano, mes, totalDias);
  const inicioEvento = new Date(evento.inicio + "T00:00:00");
  const fimEvento    = new Date(evento.fim    + "T00:00:00");

  if (inicioEvento > fimMes || fimEvento < inicioMes) return null;

  const inicioVisivel = inicioEvento < inicioMes ? inicioMes : inicioEvento;
  const fimVisivel    = fimEvento    > fimMes    ? fimMes    : fimEvento;

  return {
    left:  ((inicioVisivel.getDate() - 1) / totalDias) * 100,
    width: ((fimVisivel.getDate() - inicioVisivel.getDate() + 1) / totalDias) * 100,
  };
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function PainelPage() {
  const hoje = new Date();

  // Estado do modal
  const [modalAberto, setModalAberto] = useState(false);

  // Estado do Gantt
  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [filtroDept, setFiltroDept] = useState("todos");

  function handleEnviarSolicitacao(dados: DadosSolicitacao) {
    // TODO: POST /api/solicitacoes
    console.log("Solicitação enviada:", dados);
    setModalAberto(false);
  }

  // Navegação do Gantt
  function irAntes() {
    if (mesAtual === 0) { setMesAtual(11); setAnoAtual(a => a - 1); }
    else setMesAtual(m => m - 1);
  }
  function irDepois() {
    if (mesAtual === 11) { setMesAtual(0); setAnoAtual(a => a + 1); }
    else setMesAtual(m => m + 1);
  }

  const totalDias = diasNoMes(anoAtual, mesAtual);
  const dias = Array.from({ length: totalDias }, (_, i) => i + 1);

  const departamentos = useMemo(() => {
    const deps = Array.from(new Set(eventosMock.map(e => e.departamento))).sort();
    return ["todos", ...deps];
  }, []);

  const eventosFiltrados = useMemo(
    () => filtroDept === "todos"
      ? eventosMock
      : eventosMock.filter(e => e.departamento === filtroDept),
    [filtroDept]
  );

  const linhasGantt = useMemo(() => {
    const mapa = new Map<string, { nome: string; departamento: string; eventos: Evento[] }>();
    for (const evento of eventosFiltrados) {
      if (!calcularBarra(evento, anoAtual, mesAtual, totalDias)) continue;
      if (!mapa.has(evento.nome)) {
        mapa.set(evento.nome, { nome: evento.nome, departamento: evento.departamento, eventos: [] });
      }
      mapa.get(evento.nome)!.eventos.push(evento);
    }
    return Array.from(mapa.values()).sort(
      (a, b) => a.departamento.localeCompare(b.departamento) || a.nome.localeCompare(b.nome)
    );
  }, [eventosFiltrados, anoAtual, mesAtual, totalDias]);

  const ehHoje = (dia: number) =>
    dia === hoje.getDate() &&
    mesAtual === hoje.getMonth() &&
    anoAtual === hoje.getFullYear();

  // Solicitações pendentes do funcionário
  const solicitacoesPendentes = solicitacoesMock.filter(s => s.status === "Pendente");

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Meu Painel</h1>

      {/* ======================================================
          SEÇÃO 1 — Solicitar Férias
      ====================================================== */}
      <div className="painel-summary-grid">
        <div className="card summary-card summary-card--total">
          <div className="painel-metric-icon">
            <CalendarCheck size={20} />
          </div>
          <p className="summary-value">{saldoFerias.totalAnual}</p>
          <p className="summary-label">Dias Totais no Ano</p>
        </div>

        <div className="card summary-card summary-card--used">
          <div className="painel-metric-icon painel-metric-icon--used">
            <CalendarClock size={20} />
          </div>
          <p className="summary-value">{saldoFerias.diasUsados}</p>
          <p className="summary-label">Dias Utilizados</p>
        </div>

        <div className="card summary-card summary-card--available">
          <div className="painel-metric-icon painel-metric-icon--available">
            <CalendarPlus size={20} />
          </div>
          <p className="summary-value">{saldoFerias.diasDisponiveis}</p>
          <p className="summary-label">Dias Disponíveis</p>
        </div>
      </div>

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
      <div className="card gantt-card">
        <div className="gantt-controls">
          <select
            id="filtro-dept-painel"
            className="gantt-dept-select"
            value={filtroDept}
            onChange={e => setFiltroDept(e.target.value)}
            aria-label="Filtrar por departamento"
          >
            {departamentos.map(dep => (
              <option key={dep} value={dep}>
                {dep === "todos" ? "Todos os departamentos" : dep}
              </option>
            ))}
          </select>

          <div className="gantt-nav">
            <button className="calendar-nav-btn" onClick={irAntes} title="Mês anterior">
              <ChevronLeft size={18} />
            </button>
            <span className="calendar-month-label">{MESES[mesAtual]} {anoAtual}</span>
            <button className="calendar-nav-btn" onClick={irDepois} title="Próximo mês">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="gantt-scroll-wrapper">
          <div className="gantt-table">
            <div className="gantt-row gantt-row--header">
              <div className="gantt-label-cell gantt-label-cell--header">Pessoa</div>
              <div className="gantt-track-cell">
                {dias.map(dia => (
                  <div
                    key={dia}
                    className={[
                      "gantt-day-header",
                      ehFimDeSemana(anoAtual, mesAtual, dia) ? "gantt-day-header--weekend" : "",
                      ehHoje(dia) ? "gantt-day-header--today" : "",
                    ].join(" ")}
                    style={{
                      left:  `${((dia - 1) / totalDias) * 100}%`,
                      width: `${(1 / totalDias) * 100}%`,
                    }}
                  >
                    {dia}
                  </div>
                ))}
              </div>
            </div>

            {linhasGantt.length === 0 && (
              <p className="gantt-empty">Nenhuma férias ou folga aprovada neste período.</p>
            )}

            {linhasGantt.map(linha => (
              <div key={linha.nome} className="gantt-row">
                <div className="gantt-label-cell">
                  <div className="gantt-avatar">{linha.nome[0]}</div>
                  <div className="gantt-person-info">
                    <p className="gantt-person-name">{linha.nome}</p>
                    <p className="gantt-person-dept">{linha.departamento}</p>
                  </div>
                </div>
                <div className="gantt-track-cell">
                  {dias.map(dia =>
                    ehFimDeSemana(anoAtual, mesAtual, dia) ? (
                      <div
                        key={`wk-${dia}`}
                        className="gantt-col-weekend"
                        style={{
                          left:  `${((dia - 1) / totalDias) * 100}%`,
                          width: `${(1 / totalDias) * 100}%`,
                        }}
                      />
                    ) : null
                  )}
                  {mesAtual === hoje.getMonth() && anoAtual === hoje.getFullYear() && (
                    <div
                      className="gantt-col-today"
                      style={{
                        left:  `${((hoje.getDate() - 1) / totalDias) * 100}%`,
                        width: `${(1 / totalDias) * 100}%`,
                      }}
                    />
                  )}
                  {linha.eventos.map(evento => {
                    const barra = calcularBarra(evento, anoAtual, mesAtual, totalDias);
                    if (!barra) return null;
                    return (
                      <div
                        key={evento.id}
                        className={`gantt-bar gantt-bar--${evento.tipo === "Férias" ? "vacation" : "day-off"}`}
                        style={{ left: `${barra.left}%`, width: `${barra.width}%` }}
                        title={`${evento.nome} · ${evento.tipo} · ${formatarData(evento.inicio)} → ${formatarData(evento.fim)}`}
                      >
                        <span className="gantt-bar-label">{evento.tipo}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="calendar-legend">
          <div className="legend-item">
            <span className="legend-dot legend-dot--vacation" />Férias
          </div>
          <div className="legend-item">
            <span className="legend-dot legend-dot--day-off" />Folga
          </div>
          <div className="legend-item">
            <span className="gantt-legend-weekend" />Fim de semana
          </div>
        </div>
      </div>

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
