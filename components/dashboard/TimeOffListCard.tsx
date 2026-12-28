import { UpcomingTimeOff } from "@/types/dashboard";

type TimeOffListCardProps = {
    upcomingTimeOff: UpcomingTimeOff[];
}

export function TimeOffListCard({upcomingTimeOff
}: TimeOffListCardProps) {
    return (
        <div className="card">
        <h2 className="card-title">Folgas e Férias do Mês</h2>
        <div className="table-scroll">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Início</th>
                <th>Fim</th>
              </tr>
            </thead>
            <tbody>
              {upcomingTimeOff.map((f) => (
                <tr key={f.id}>
                  <td>{f.nome}</td>
                  <td>
                    <span className={`badge badge--${f.tipo === "Férias" ? "vacation" : "day-off"}`}>
                      {f.tipo}
                    </span>
                  </td>
                  <td>{f.inicio}</td>
                  <td>{f.fim}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>   
        
    )
}