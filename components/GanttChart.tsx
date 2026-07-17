"use client";
import "../app/dashboard/calendario/calendario.css";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// ============================================================
// TIPO exportado — importe onde precisar declarar eventos
// ============================================================

export type Evento = {
  id: number;
  nome: string;
  departamento: string;
  tipo: "Férias" | "Folga";
  inicio: string; // "YYYY-MM-DD"
  fim: string;    // "YYYY-MM-DD"
};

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
// COMPONENTE
// ============================================================

interface GanttChartProps {
  eventos: Evento[];
}

export default function GanttChart({ eventos }: GanttChartProps) {
  const hoje = new Date();

  const [mesAtual, setMesAtual]   = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual]   = useState(hoje.getFullYear());
  const [filtroDept, setFiltroDept] = useState("todos");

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
    const deps = Array.from(new Set(eventos.map(e => e.departamento))).sort();
    return ["todos", ...deps];
  }, [eventos]);

  const eventosFiltrados = useMemo(
    () => filtroDept === "todos"
      ? eventos
      : eventos.filter(e => e.departamento === filtroDept),
    [filtroDept, eventos]
  );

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

      {/* ---- Tabela Gantt ---- */}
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

      {/* ---- Legenda ---- */}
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
  );
}
