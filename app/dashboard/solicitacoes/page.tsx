"use client";

import "./solicitacoes.css";
import "../dashboard-content.css";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Toast } from "@/components/Toast";


// ============================================================
// TIPO — Define a "forma" de cada solicitação vinda do banco
// ============================================================

type Solicitacao = {
  id: string;             // ID do banco (string, não number)
  nome: string;
  cargo: string;
  tipo: "Férias" | "Folga";
  inicio: string;         // "DD/MM/YYYY"
  fim: string;            // "DD/MM/YYYY"
  dias: number;
  status: "pendente" | "aprovada" | "recusada";
};

type SolicitacoesAPI = {
  id: string;
  status: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  user?: {name?: string, department?: string}
}

// Converte do formato do banco para o formato do componente
function formatarSolicitacao(s: SolicitacoesAPI): Solicitacao {
  return {
    id: s.id,
    nome: s.user?.name ?? "—",
    cargo: s.user?.department ?? "—",
    tipo: s.type === "FERIAS" ? "Férias" : "Folga",
    inicio: new Date(s.startDate).toLocaleDateString("pt-BR"),
    fim: new Date(s.endDate).toLocaleDateString("pt-BR"),
    dias: s.days,
    status:
      s.status === "PENDENTE"
        ? "pendente"
        : s.status === "APROVADA"
        ? "aprovada"
        : "recusada",
  };
}


// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function SolicitacoesPage() {
  // ---- ESTADOS ----
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState<
    "todas" | "pendente" | "aprovada" | "recusada"
  >("todas");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [pagina, setPagina] = useState(1);
  const itensPorPagina = 10;

  // ---- BUSCAR DADOS DO BANCO ----
  async function buscarSolicitacoes() {
    setCarregando(true);
    try {
      const res = await fetch("/api/auth/solicitacoes/todas");
      const data = await res.json();
      setSolicitacoes(data.solicitacoes.map(formatarSolicitacao));
    } catch {
      console.error("Erro ao carregar solicitações.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarSolicitacoes();
  }, []);

  // ---- APROVAR / RECUSAR (chama a API e recarrega a lista) ----
  async function atualizarStatus(id: string, novoStatus: "APROVADA" | "RECUSADA") {
    setProcessingId(`${id}-${novoStatus}`);
    try {
    const res = await fetch(`/api/auth/solicitacoes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: novoStatus }),
    });

    if (res.ok) {
      buscarSolicitacoes();
      setToast({ message: novoStatus === "APROVADA" ? "Solicitação aprovada!" : "Solicitação recusada.", type: "success" }) 
    } else {
      console.error("Erro HTTP ao atualizar status:", res.status)
      setToast({ message: "Erro ao atualizar status. Tente novamente.", type: "error" })
    }
  } catch(error) {
      console.error("Erro de rede ao atualizar status.", error)
      setToast({ message: "Erro de conexão. Tente novamente.", type: "error" })
    
  } finally {
      setProcessingId(null);
    }
  }

  // ---- DADOS DERIVADOS ----
  const solicitacoesFiltradas =
    filtro === "todas"
      ? solicitacoes
      : solicitacoes.filter((s) => s.status === filtro);

  const pendentes = solicitacoes.filter((s) => s.status === "pendente").length;
  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada").length;
  const recusadas = solicitacoes.filter((s) => s.status === "recusada").length;
  const totalPaginas = Math.ceil(solicitacoesFiltradas.length / itensPorPagina);

  const solicitacoesPaginadas = solicitacoesFiltradas.slice(
    (pagina - 1) * itensPorPagina,
    pagina * itensPorPagina
  );

  // ---- RENDERIZAÇÃO ----
  return (
    <div>
      <h1 className="page-title">Solicitações de Férias</h1>

      {/* Cards de resumo */}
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

      {/* Abas de filtro */}
      <div className="filter-tabs">
        {(["todas", "pendente", "aprovada", "recusada"] as const).map((f) => (
          <button
            key={f}
            className={`filter-tab ${filtro === f ? "filter-tab--active" : ""}`}
            onClick={() => {setFiltro(f); setPagina(1)}}
          >
            {f === "todas"
              ? "Todas"
              : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
          </button>
        ))}
      </div>

      {/* Tabela */}
      <div className="card">
        {carregando ? (
          <p className="empty-state">Carregando...</p>
        ) : solicitacoesFiltradas.length === 0 ? (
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
              {solicitacoesPaginadas.map((s) => (
                <tr key={s.id}>
                  <td>{s.nome}</td>
                  <td>{s.cargo}</td>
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
                  <td>
                    <span className={`status-badge status-badge--${s.status}`}>
                      {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    </span>
                  </td>
                  <td>
                    {s.status === "pendente" ? (
                      <div className="action-buttons">
                        <button
                          className="btn-approve"
                          onClick={() => atualizarStatus(s.id, "APROVADA")}
                          title="Aprovar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${s.id}-APROVADA` ? "Aguarde..." : <><Check size={15} /> Aprovar</>}

                          
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => atualizarStatus(s.id, "RECUSADA")}
                          title="Recusar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${s.id}-RECUSADA` ? "Aguarde..." : <><X size={15} /> Recusar</>}

                        </button>
                      </div>
                    ) : (
                      <span className="no-action">—</span>
                    )}
                  </td>
                </tr>
                
              ))}
            </tbody>
              </table>
        )}

        {totalPaginas > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              onClick={() => setPagina((p) => p - 1)}
              disabled={pagina === 1}
            >
              ← Anterior
            </button>
            <span className="pagination-info">
              Página {pagina} de {totalPaginas}
            </span>
            <button
              className="pagination-btn"
              onClick={() => setPagina((p) => p + 1)}
              disabled={pagina === totalPaginas}
            >
              Próxima →
            </button>
          </div>
        )}
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
