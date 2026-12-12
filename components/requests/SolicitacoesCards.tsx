type SolicitacoesCardsProps = {
    pendentes: number;
    aprovadas: number;
    recusadas: number;
}

export function SolicitacoesCards({pendentes, aprovadas, recusadas}: SolicitacoesCardsProps) {
    return (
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
    )
}