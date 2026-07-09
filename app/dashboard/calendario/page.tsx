"use client";
// ↑ Precisa estar na primeira linha!
// Diz ao Next.js que este componente roda no navegador (porque usa useState, cliques, etc.)

import "./calendario.css";
import "../dashboard-content.css";
// ↑ Importamos os dois CSS:
//   - calendario.css → estilos NOVOS desta página
//   - dashboard-content.css → para reutilizar .card, .badge, etc.

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// ============================================================
// TIPO — Define a "forma" de cada evento no calendário
// ============================================================
// Um evento é uma férias ou folga APROVADA de um funcionário.

type Evento = {
  id: number;
  nome: string;
  cargo: string;
  tipo: "Férias" | "Folga";
  inicio: string; // formato "YYYY-MM-DD" (padrão que o JS entende nativamente)
  fim: string;    // formato "YYYY-MM-DD"
};

// ============================================================
// DADOS MOCKADOS — Substitua por fetch() quando tiver a API
// ============================================================
// Aqui ficam APENAS as solicitações já APROVADAS.
// Quando tiver backend, esses dados virão de:
//   GET /api/eventos?status=aprovada&mes=07&ano=2026

const eventosMock: Evento[] = [
  {
    id: 1,
    nome: "Camila Ramos",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "2026-07-15",
    fim: "2026-07-28",
  },
  {
    id: 2,
    nome: "Pedro Alves",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "2026-07-01",
    fim: "2026-07-15",
  },
  {
    id: 3,
    nome: "Fernanda Lima",
    cargo: "QA",
    tipo: "Folga",
    inicio: "2026-07-10",
    fim: "2026-07-10",
  },
  {
    id: 4,
    nome: "Ana Silva",
    cargo: "QA",
    tipo: "Folga",
    inicio: "2026-07-22",
    fim: "2026-07-22",
  },
  {
    id: 5,
    nome: "Lucas Oliveira",
    cargo: "Designer",
    tipo: "Férias",
    inicio: "2026-08-04",
    fim: "2026-08-18",
  },
  {
    id: 6,
    nome: "Mariana Torres",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "2026-08-10",
    fim: "2026-08-24",
  },
  {
    id: 7,
    nome: "Bruno Farias",
    cargo: "QA",
    tipo: "Folga",
    inicio: "2026-06-25",
    fim: "2026-06-25",
  },
  {
    id: 8,
    nome: "Ricardo Souza",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "2026-06-20",
    fim: "2026-07-03",
  },
];

// ============================================================
// NOMES DOS MESES E DIAS — em português
// ============================================================

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril",
  "Maio", "Junho", "Julho", "Agosto",
  "Setembro", "Outubro", "Novembro", "Dezembro",
];

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// ============================================================
// FUNÇÕES AUXILIARES — Lógica de datas
// ============================================================

// Quantos dias tem no mês? Ex: Julho/2026 = 31
function diasNoMes(ano: number, mes: number): number {
  // O truque: new Date(2026, 7, 0) retorna o ÚLTIMO dia de julho (31)
  // Porque mês 7 = agosto, e dia 0 = "um dia antes do dia 1 de agosto" = 31/07
  return new Date(ano, mes + 1, 0).getDate();
}

// Em que dia da semana começa o mês? (0=Dom, 1=Seg, ..., 6=Sáb)
// Ex: 01/07/2026 cai numa quarta (3)
function primeiroDiaDaSemana(ano: number, mes: number): number {
  return new Date(ano, mes, 1).getDay();
}

// Verifica se uma data (string "YYYY-MM-DD") cai dentro de um período
// Usamos para saber se um evento "pega" determinado dia do calendário
function dataEstaDentro(dataStr: string, inicio: string, fim: string): boolean {
  const data = new Date(dataStr + "T00:00:00");
  const ini = new Date(inicio + "T00:00:00");
  const end = new Date(fim + "T00:00:00");
  return data >= ini && data <= end;
}

// Formata "YYYY-MM-DD" para "DD/MM" (ex: "2026-07-15" → "15/07")
function formatarData(dataStr: string): string {
  const [, mes, dia] = dataStr.split("-");
  return `${dia}/${mes}`;
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function CalendarioPage() {
  // ---- ESTADOS ----

  // Mês e ano sendo exibidos (começa no mês atual)
  const hoje = new Date();
  const [mesAtual, setMesAtual] = useState(hoje.getMonth());     // 0-11
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());  // ex: 2026

  // Dia selecionado pelo clique (null = nenhum selecionado)
  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(null);

  // ---- NAVEGAÇÃO ENTRE MESES ----

  function irParaMesAnterior() {
    setDiaSelecionado(null); // Limpa seleção ao trocar mês
    if (mesAtual === 0) {
      // Se estiver em Janeiro, volta para Dezembro do ano anterior
      setMesAtual(11);
      setAnoAtual(anoAtual - 1);
    } else {
      setMesAtual(mesAtual - 1);
    }
  }

  function irParaProximoMes() {
    setDiaSelecionado(null);
    if (mesAtual === 11) {
      // Se estiver em Dezembro, avança para Janeiro do próximo ano
      setMesAtual(0);
      setAnoAtual(anoAtual + 1);
    } else {
      setMesAtual(mesAtual + 1);
    }
  }

  // ---- DADOS DERIVADOS ----

  const totalDias = diasNoMes(anoAtual, mesAtual);
  const offsetInicio = primeiroDiaDaSemana(anoAtual, mesAtual);

  // Para cada dia do mês, descobre quais eventos caem naquele dia
  // Retorna um array tipo: [{ dia: 1, eventos: [...] }, { dia: 2, eventos: [] }, ...]
  function eventosNoDia(dia: number): Evento[] {
    // Monta a string da data no formato "YYYY-MM-DD"
    // O padStart garante que o mês e dia sempre tenham 2 dígitos (07, não 7)
    const dataStr = `${anoAtual}-${String(mesAtual + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    return eventosMock.filter((e) => dataEstaDentro(dataStr, e.inicio, e.fim));
  }

  // Verifica se é o dia de hoje
  function ehHoje(dia: number): boolean {
    return (
      dia === hoje.getDate() &&
      mesAtual === hoje.getMonth() &&
      anoAtual === hoje.getFullYear()
    );
  }

  // Eventos do dia selecionado (para o painel de detalhes)
  const eventosDoSelecionado = diaSelecionado
    ? eventosNoDia(diaSelecionado)
    : [];

  // ---- RENDERIZAÇÃO ----

  return (
    <div>
      {/* ---- Título da página ---- */}
      <h1 className="page-title">Calendário</h1>

      {/* ---- Card do calendário ---- */}
      <div className="card">
        {/* Cabeçalho: ← Julho 2026 → */}
        <div className="calendar-header">
          <button
            className="calendar-nav-btn"
            onClick={irParaMesAnterior}
            title="Mês anterior"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="calendar-month-label">
            {MESES[mesAtual]} {anoAtual}
          </span>

          <button
            className="calendar-nav-btn"
            onClick={irParaProximoMes}
            title="Próximo mês"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Grid do calendário */}
        <div className="calendar-grid">
          {/* Linha dos dias da semana (Dom, Seg, Ter...) */}
          {DIAS_SEMANA.map((d) => (
            <div key={d} className="calendar-weekday">
              {d}
            </div>
          ))}

          {/* Células vazias ANTES do dia 1 */}
          {/* Se o mês começa na quarta (3), precisamos de 3 células vazias */}
          {Array.from({ length: offsetInicio }).map((_, i) => (
            <div key={`empty-start-${i}`} className="calendar-day calendar-day--empty" />
          ))}

          {/* Os dias do mês (1, 2, 3, ..., 31) */}
          {Array.from({ length: totalDias }).map((_, i) => {
            const dia = i + 1;
            const eventos = eventosNoDia(dia);
            const isHoje = ehHoje(dia);
            const isSelecionado = diaSelecionado === dia;

            // Mostra no máximo 2 eventos na célula; se tiver mais, mostra "+N"
            const MAX_VISIVEIS = 2;
            const eventosVisiveis = eventos.slice(0, MAX_VISIVEIS);
            const eventosRestantes = eventos.length - MAX_VISIVEIS;

            return (
              <div
                key={dia}
                className={`calendar-day ${isHoje ? "calendar-day--today" : ""} ${isSelecionado ? "calendar-day--selected" : ""}`}
                onClick={() => setDiaSelecionado(dia)}
              >
                {/* Número do dia */}
                <span className="day-number">{dia}</span>

                {/* Indicadores de eventos */}
                {eventos.length > 0 && (
                  <div className="day-events">
                    {eventosVisiveis.map((e) => (
                      <span
                        key={e.id}
                        className={`day-event-dot day-event-dot--${e.tipo === "Férias" ? "vacation" : "day-off"}`}
                      >
                        {e.nome.split(" ")[0]}
                      </span>
                    ))}
                    {eventosRestantes > 0 && (
                      <span className="day-event-more">
                        +{eventosRestantes} mais
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Células vazias DEPOIS do último dia (para completar a última linha) */}
          {(() => {
            const totalCelulas = offsetInicio + totalDias;
            const celulasRestantes = totalCelulas % 7 === 0 ? 0 : 7 - (totalCelulas % 7);
            return Array.from({ length: celulasRestantes }).map((_, i) => (
              <div key={`empty-end-${i}`} className="calendar-day calendar-day--empty" />
            ));
          })()}
        </div>

        {/* Legenda */}
        <div className="calendar-legend">
          <div className="legend-item">
            <span className="legend-dot legend-dot--vacation" />
            Férias
          </div>
          <div className="legend-item">
            <span className="legend-dot legend-dot--day-off" />
            Folga
          </div>
        </div>
      </div>

      {/* ---- Painel de detalhes (aparece ao clicar num dia) ---- */}
      {diaSelecionado !== null && (
        <div className="card detail-panel">
          <div className="detail-panel-header">
            <h2 className="detail-panel-title">
              {/* Mostra "15 de Julho de 2026" */}
              {diaSelecionado} de {MESES[mesAtual]} de {anoAtual}
            </h2>
            <button
              className="detail-panel-close"
              onClick={() => setDiaSelecionado(null)}
              title="Fechar"
            >
              <X size={16} />
            </button>
          </div>

          {eventosDoSelecionado.length === 0 ? (
            <p className="detail-empty">Nenhuma férias ou folga neste dia.</p>
          ) : (
            <ul className="detail-list">
              {eventosDoSelecionado.map((e) => (
                <li key={e.id} className="detail-item">
                  {/* Avatar com a primeira letra do nome */}
                  <div
                    className={`detail-avatar detail-avatar--${e.tipo === "Férias" ? "vacation" : "day-off"}`}
                  >
                    {e.nome[0]}
                  </div>
                  <div>
                    <p className="detail-name">{e.nome}</p>
                    <p className="detail-meta">
                      {e.cargo} · {e.tipo} · {formatarData(e.inicio)} → {formatarData(e.fim)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
