"use client";
import "./solicitacoes.css";
import "../dashboard-content.css";
import { useEffect, useState } from "react";
import { formatarSolicitacaoParaUI } from "@/lib/mappers";
import { Toast } from "@/components/Toast";
import { TimeOffRequest, RequestFilter, RequestStatus } from "@/types/request"
import { Pagination } from "@/components/Pagination";
import { RequestsCards } from "@/components/requests/RequestsCards";
import { RequestsFilters } from "@/components/requests/RequestsFilters";
import { RequestsTable } from "@/components/requests/RequestsTable";

export default function SolicitacoesPage() {
  const [requests, setRequests] = useState<TimeOffRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<RequestFilter>("todas");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

    async function buscarSolicitacoes() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/solicitacoes/todas");
      const data = await res.json();
      setSolicitacoes(data.solicitacoes.map(formatarSolicitacaoParaUI));
    } catch {
      console.error("Erro ao carregar solicitações.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    buscarSolicitacoes();
  }, []);

  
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

  
  const solicitacoesFiltradas =
    filtro === "todas"
      ? solicitacoes
      : solicitacoes.filter((s) => s.status === filtro);

  const pendentes = solicitacoes.filter((s) => s.status === "pendente").length;
  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada").length;
  const recusadas = solicitacoes.filter((s) => s.status === "recusada").length;
  const totalPaginas = Math.ceil(solicitacoesFiltradas.length / itensPorPagina);

  const solicitacoesPaginadas = solicitacoesFiltradas.slice(
    (page - 1) * itensPorPagina,
    page * itensPorPagina
  );

  
  return (
    <div>
      <h1 className="page-title">Solicitações de Férias</h1>
      <RequestsCards
        pending={pendentes}
        approved={aprovadas}
        rejected={recusadas}
      />
      <RequestsFilters
        filter={filtro}
        onFilterChange={(novoFiltro) => {
          setFiltro(novoFiltro)
          setPage(1)
        }}
      />
      <div className="card">
        <RequestsTable
          requests={solicitacoesPaginadas}
          loading={loading}
          processingId={processingId}
          onUpdateStatus={atualizarStatus}
        />
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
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
