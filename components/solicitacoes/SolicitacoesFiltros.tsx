"use client"
import { FiltroSolicitacao } from "@/types/solicitacao"

type SolicitacoesFiltrosProps = {
    filtro: FiltroSolicitacao
    onMudarFiltro: (novoFiltro: FiltroSolicitacao) => void;
}

export function SolicitacoesFiltros({filtro, onMudarFiltro}: SolicitacoesFiltrosProps) {
    return (
        <div className="filter-tabs">
        {(["todas", "pendente", "aprovada", "recusada"] as const).map((f) => (
          <button
            key={f}
            className={`filter-tab ${filtro === f ? "filter-tab--active" : ""}`}
            onClick={() => {onMudarFiltro(f)}}
          >
            {f === "todas"
              ? "Todas"
              : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
          </button>
        ))}
      </div>
    )
}
