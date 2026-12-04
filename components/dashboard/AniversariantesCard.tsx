import { Aniversariante } from "@/types/dashboard" 


type AniversariantesCardProps = {
    aniversariantes: Aniversariante[];
}

export function AniversariantesCard({
    aniversariantes
}: AniversariantesCardProps){
    return (
      <div className="card birthdays-card">
        <h2 className="card-title">🎂 Aniversariantes do Mês</h2>
          <ul className="birthday-list">
            {aniversariantes.map((a) => (
              <li key={a.nome} className="birthday-item">
                <div className="birthday-avatar">{a.nome[0]}</div>
                <div>
                  <p className="birthday-name">{a.nome}</p>
                  <p className="birthday-meta">
                    {a.cargo} · {a.data}
                  </p>
                </div>
              </li>
            ))}
          </ul>
      </div>
    )
}