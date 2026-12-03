"use client";
import "./solicitacoes.css";
import "../dashboard-content.css";
import { useEffect, useState } from "react";
import { formatarSolicitacaoParaUI } from "@/lib/mappers";
import { Toast } from "@/components/Toast";
import { Solicitacao, FiltroSolicitacao } from "@/types/solicitacao"
import { Pagination } from "@/components/Pagination";
import { SolicitacoesCards } from "@/components/solicitacoes/SolicitacoesCards";
import { SolicitacoesFiltros } from "@/components/solicitacoes/SolicitacoesFiltros";
import { SolicitacoesTable } from "@/components/solicitacoes/SolicitacoesTable";

export default function SolicitacoesPage() {
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState<FiltroSolicitacao>("todas");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [pagina, setPagina] = useState(1);
  const itensPorPagina = 10;

    async function buscarSolicitacoes() {
    setCarregando(true);
    try {
      const res = await fetch("/api/auth/solicitacoes/todas");
      const data = await res.json();
      setSolicitacoes(data.solicitacoes.map(formatarSolicitacaoParaUI));
    } catch {
      console.error("Erro ao carregar solicitações.");
    } finally {
      setCarregando(false);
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
    (pagina - 1) * itensPorPagina,
    pagina * itensPorPagina
  );

  
  return (
    <div>
      <h1 className="page-title">Solicitações de Férias</h1>
      <SolicitacoesCards
        pendentes={pendentes}
        aprovadas={aprovadas}
        recusadas={recusadas}
      />
      <SolicitacoesFiltros
        filtro={filtro}
        onMudarFiltro={(novoFiltro) => {
          setFiltro(novoFiltro)
          setPagina(1)
        }}
      />
      <div className="card">
        <SolicitacoesTable
          solicitacoes={solicitacoesPaginadas}
          carregando={carregando}
          processingId={processingId}
          onAtualizarStatus={atualizarStatus}
        />
        <Pagination
          pagina={pagina}
          totalPaginas={totalPaginas}
          onMudarPagina={setPagina}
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
