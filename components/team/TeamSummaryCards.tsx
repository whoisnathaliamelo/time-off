type TeamSummaryCardsProps = {
    total: number;
    active: number;
    onVacation: number;
    onDayOff: number;
}

export function TeamSummaryCards({ total, active, onVacation, onDayOff }: TeamSummaryCardsProps) {
    return (
      <div className="team-summary-grid">
        <div className="card summary-card">
          <p className="summary-value">{total}</p>
          <p className="summary-label">Total de Funcionários</p>
        </div>
        <div className="card summary-card summary-card--active">
          <p className="summary-value">{active}</p>
          <p className="summary-label">Ativos Hoje</p>
        </div>
        <div className="card summary-card summary-card--vacation">
          <p className="summary-value">{onVacation}</p>
          <p className="summary-label">Em Férias</p>
        </div>
        <div className="card summary-card summary-card--dayoff">
          <p className="summary-value">{onDayOff}</p>
          <p className="summary-label">De Folga</p>
        </div>
      </div>
    )
}