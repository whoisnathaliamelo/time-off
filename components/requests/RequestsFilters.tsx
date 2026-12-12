"use client"
import { RequestFilter } from "@/types/request"

type SolicitacoesFiltrosProps = {
    filter: RequestFilter
    onFilterChange: (novoFiltro: RequestFilter) => void;
}

export function SolicitacoesFiltros({filter, onFilterChange}: SolicitacoesFiltrosProps) {
    return (
        <div className="filter-tabs">
        {(["todas", "pendente", "aprovada", "recusada"] as const).map((f) => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? "filter-tab--active" : ""}`}
            onClick={() => {onFilterChange(f)}}
          >
            {f === "todas"
              ? "Todas"
              : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
          </button>
        ))}
      </div>
    )
}
