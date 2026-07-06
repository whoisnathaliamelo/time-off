"use client";
// ↑ Precisa estar na primeira linha!
// Diz ao Next.js que este componente roda no navegador (porque usa useState, cliques, etc.)

import "./solicitacoes.css";
import "../dashboard-content.css";
// ↑ Importamos os dois CSS:
//   - solicitacoes.css → estilos NOVOS desta página
//   - dashboard-content.css → para reutilizar .card, .simple-table, .badge, .btn-approve, etc.

import { useState } from "react";
import { Check, X } from "lucide-react";

// ============================================================
// TIPO — Define a "forma" de cada solicitação
// ============================================================
// Isso ajuda o TypeScript a te avisar se você errar algum campo.
// Ex: se escrever "solicitacao.name" em vez de "solicitacao.nome", ele reclama.

type Solicitacao = {
  id: number;
  nome: string;
  cargo: string;
  tipo: "Férias" | "Folga";
  inicio: string;
  fim: string;
  dias: number;
  status: "pendente" | "aprovada" | "recusada";
};

// ============================================================
// DADOS MOCKADOS — Substitua por fetch() quando tiver a API
// ============================================================
// São dados falsos para montar a tela. Depois trocamos por dados reais do banco.

const solicitacoesMock: Solicitacao[] = [
  {
    id: 1,
    nome: "Mariana Torres",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "01/07/2026",
    fim: "14/07/2026",
    dias: 14,
    status: "pendente",
  },
  {
    id: 2,
    nome: "Bruno Farias",
    cargo: "QA",
    tipo: "Folga",
    inicio: "10/07/2026",
    fim: "10/07/2026",
    dias: 1,
    status: "pendente",
  },
  {
    id: 3,
    nome: "Camila Ramos",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "15/07/2026",
    fim: "28/07/2026",
    dias: 14,
    status: "aprovada",
  },
  {
    id: 4,
    nome: "Lucas Oliveira",
    cargo: "Designer",
    tipo: "Férias",
    inicio: "05/06/2026",
    fim: "19/06/2026",
    dias: 14,
    status: "recusada",
  },
  {
    id: 5,
    nome: "Ana Silva",
    cargo: "QA",
    tipo: "Folga",
    inicio: "22/07/2026",
    fim: "22/07/2026",
    dias: 1,
    status: "pendente",
  },
  {
    id: 6,
    nome: "Pedro Alves",
    cargo: "Dev",
    tipo: "Férias",
    inicio: "01/08/2026",
    fim: "15/08/2026",
    dias: 15,
    status: "aprovada",
  },
];

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function SolicitacoesPage() {
  // ---- ESTADOS ----

  // Lista completa de solicitações.
  // Fica dentro do useState porque quando o admin aprova/recusa,
  // o React precisa redesenhar a tabela com o status novo.
  const [solicitacoes, setSolicitacoes] = useState(solicitacoesMock);

  // Qual aba de filtro está selecionada (começa mostrando "todas")
  const [filtro, setFiltro] = useState<
    "todas" | "pendente" | "aprovada" | "recusada"
  >("todas");

  // ---- DADOS DERIVADOS (calculados a partir do estado) ----

  // Filtra a lista conforme a aba selecionada
  const solicitacoesFiltradas =
    filtro === "todas"
      ? solicitacoes
      : solicitacoes.filter((s) => s.status === filtro);

  // Contadores para os cards de resumo
  const pendentes = solicitacoes.filter((s) => s.status === "pendente").length;
  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada").length;
  const recusadas = solicitacoes.filter((s) => s.status === "recusada").length;

  // ---- FUNÇÕES DE AÇÃO ----

  // Quando o admin clica em "Aprovar":
  // Percorre todas as solicitações e MUDA o status da que tem o id clicado.
  // O "...s" copia todos os campos e o "status: 'aprovada'" sobrescreve só o status.
  function handleAprovar(id: number) {
    setSolicitacoes((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "aprovada" as const } : s
      )
    );
  }

  // Mesmo princípio do aprovar, mas muda para "recusada"
  function handleRecusar(id: number) {
    setSolicitacoes((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "recusada" as const } : s
      )
    );
  }

  // ---- RENDERIZAÇÃO (o que aparece na tela) ----

  return (
    <div>
      {/* ---- Título da página ---- */}
      <h1 className="page-title">Solicitações de Férias</h1>

      {/* ---- Cards de resumo (Pendentes / Aprovadas / Recusadas) ---- */}
      <div className="summary-grid">
        <div className="card summary-card summary-card--pending">
          <p className="summary-value">{pendentes}</p>
          <p className="summary-label">Pendentes</p>
        </div>
        <div className="card summary-card summary-card--approved">
          <p className="summary-value">{aprovadas}</p>
          <p className="summary-label">Aprovadas</p>
        </div>
        <div className="card summary-card summary-card--rejected">
          <p className="summary-value">{recusadas}</p>
          <p className="summary-label">Recusadas</p>
        </div>
      </div>

      {/* ---- Abas de filtro ---- */}
      {/* 
        O .map() percorre o array ["todas", "pendente", "aprovada", "recusada"]
        e cria um <button> para cada um, evitando repetir código 4 vezes.
      */}
      <div className="filter-tabs">
        {(["todas", "pendente", "aprovada", "recusada"] as const).map((f) => (
          <button
            key={f}
            className={`filter-tab ${filtro === f ? "filter-tab--active" : ""}`}
            onClick={() => setFiltro(f)}
          >
            {/* Transforma "pendente" → "Pendentes", "aprovada" → "Aprovadas", etc. */}
            {f === "todas"
              ? "Todas"
              : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
          </button>
        ))}
      </div>

      {/* ---- Tabela de solicitações ---- */}
      <div className="card">
        {solicitacoesFiltradas.length === 0 ? (
          // Se não houver resultados para o filtro selecionado
          <p className="empty-state">Nenhuma solicitação encontrada.</p>
        ) : (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Cargo</th>
                <th>Tipo</th>
                <th>Início</th>
                <th>Fim</th>
                <th>Dias</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {solicitacoesFiltradas.map((s) => (
                <tr key={s.id}>
                  <td>{s.nome}</td>
                  <td>{s.cargo}</td>

                  {/* Badge de tipo: Férias (azul) ou Folga (verde) */}
                  <td>
                    <span
                      className={`badge badge--${
                        s.tipo === "Férias" ? "vacation" : "day-off"
                      }`}
                    >
                      {s.tipo}
                    </span>
                  </td>

                  <td>{s.inicio}</td>
                  <td>{s.fim}</td>
                  <td>{s.dias} dias</td>

                  {/* Badge de status: Pendente (laranja), Aprovada (verde), Recusada (vermelho) */}
                  <td>
                    <span className={`status-badge status-badge--${s.status}`}>
                      {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    </span>
                  </td>

                  {/* Botões de ação — só aparecem se o status for "pendente" */}
                  <td>
                    {s.status === "pendente" ? (
                      <div className="action-buttons">
                        <button
                          className="btn-approve"
                          onClick={() => handleAprovar(s.id)}
                          title="Aprovar"
                        >
                          <Check size={15} />
                          Aprovar
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => handleRecusar(s.id)}
                          title="Recusar"
                        >
                          <X size={15} />
                          Recusar
                        </button>
                      </div>
                    ) : (
                      // Quando já foi aprovada ou recusada, mostra só um traço
                      <span className="no-action">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
