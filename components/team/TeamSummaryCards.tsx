type FuncionarioGridProps = {
    total: number;
    ativos: number;
    emFerias: number;
    deFolga: number;
}

export function FuncionarioGrid({ total, ativos, emFerias, deFolga }: FuncionarioGridProps) {
    return (
      <div className="team-summary-grid">
        <div className="card summary-card">
          <p className="summary-value">{total}</p>
          <p className="summary-label">Total de Funcionários</p>
        </div>
        <div className="card summary-card summary-card--active">
          <p className="summary-value">{ativos}</p>
          <p className="summary-label">Ativos Hoje</p>
        </div>
        <div className="card summary-card summary-card--vacation">
          <p className="summary-value">{emFerias}</p>
          <p className="summary-label">Em Férias</p>
        </div>
        <div className="card summary-card summary-card--dayoff">
          <p className="summary-value">{deFolga}</p>
          <p className="summary-label">De Folga</p>
        </div>
      </div>
    )
}