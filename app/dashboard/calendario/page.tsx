"use client";
import "./calendario.css";
import "../dashboard-content.css";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// ============================================================
// TIPOS
// ============================================================

type Evento = {
  id: number;
  nome: string;
  departamento: string;
  tipo: "Férias" | "Folga";
  inicio: string; // "YYYY-MM-DD"
  fim: string;    // "YYYY-MM-DD"
};

// ============================================================
// DADOS MOCKADOS — GET /api/eventos?status=aprovada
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
// CONSTANTES
// ============================================================

const MESES = [
  "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
  "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro",
];

// ============================================================
// HELPERS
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

/**
 * Calcula a posição (left %) e largura (width %) da barra de um evento
 * dentro do mês visível. Retorna null se o evento não ocorre neste mês.
 */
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

  const diaInicio = inicioVisivel.getDate();
  const diaFim    = fimVisivel.getDate();

  return {
    left:  ((diaInicio - 1) / totalDias) * 100,
    width: ((diaFim - diaInicio + 1) / totalDias) * 100,
  };
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function CalendarioPage() {
  const hoje = new Date();

  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [filtroDept, setFiltroDept] = useState("todos");

  // Navegação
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

  // Lista de departamentos para o select
  const departamentos = useMemo(() => {
    const deps = Array.from(new Set(eventosMock.map(e => e.departamento))).sort();
    return ["todos", ...deps];
  }, []);

  // Eventos filtrados pelo departamento selecionado
  const eventosFiltrados = useMemo(
    () => filtroDept === "todos"
      ? eventosMock
      : eventosMock.filter(e => e.departamento === filtroDept),
    [filtroDept]
  );

  // Agrupa eventos por pessoa (apenas as que têm eventos neste mês)
  const linhas = useMemo(() => {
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

  return (
    <div>
      <h1 className="page-title">Calendário da Equipe</h1>

      <div className="card gantt-card">

        {/* ---- Controles ---- */}
        <div className="gantt-controls">
          <select
            id="filtro-departamento"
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

        {/* ---- Gantt ---- */}
        <div className="gantt-scroll-wrapper">
          <div className="gantt-table">

            {/* Cabeçalho de dias */}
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

            {/* Estado vazio */}
            {linhas.length === 0 && (
              <p className="gantt-empty">Nenhuma férias ou folga aprovada neste período.</p>
            )}

            {/* Linhas por pessoa */}
            {linhas.map(linha => (
              <div key={linha.nome} className="gantt-row">
                {/* Rótulo */}
                <div className="gantt-label-cell">
                  <div className="gantt-avatar">{linha.nome[0]}</div>
                  <div className="gantt-person-info">
                    <p className="gantt-person-name">{linha.nome}</p>
                    <p className="gantt-person-dept">{linha.departamento}</p>
                  </div>
                </div>

                {/* Trilha */}
                <div className="gantt-track-cell">
                  {/* Colunas de fim de semana */}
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

                  {/* Coluna de hoje */}
                  {mesAtual === hoje.getMonth() && anoAtual === hoje.getFullYear() && (
                    <div
                      className="gantt-col-today"
                      style={{
                        left:  `${((hoje.getDate() - 1) / totalDias) * 100}%`,
                        width: `${(1 / totalDias) * 100}%`,
                      }}
                    />
                  )}

                  {/* Barras de evento */}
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

        {/* ---- Legenda ---- */}
        <div className="calendar-legend">
          <div className="legend-item">
            <span className="legend-dot legend-dot--vacation" />
            Férias
          </div>
          <div className="legend-item">
            <span className="legend-dot legend-dot--day-off" />
            Folga
          </div>
          <div className="legend-item">
            <span className="gantt-legend-weekend" />
            Fim de semana
          </div>
        </div>
      </div>
    </div>
  );
}
