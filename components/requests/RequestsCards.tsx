type SolicitacoesCardsProps = {
    pending: number;
    approved: number;
    rejected: number;
}

export function SolicitacoesCards({pending, approved, rejected}: SolicitacoesCardsProps) {
    return (
         <div className="summary-grid">
        <div className="card summary-card summary-card--pending">
          <p className="summary-value">{pending}</p>
          <p className="summary-label">Pendentes</p>
        </div>
        <div className="card summary-card summary-card--approved">
          <p className="summary-value">{approved}</p>
          <p className="summary-label">Aprovadas</p>
        </div>
        <div className="card summary-card summary-card--rejected">
          <p className="summary-value">{rejected}</p>
          <p className="summary-label">Recusadas</p>
        </div>
      </div>
    )
}