"use client"
import { SolicitacaoPendente } from "@/types/dashboard"
import { Check, X } from "lucide-react"

type SolicitacoesPendentesProps = {
    solicitacoes: SolicitacaoPendente[]
    processingId: string | null
    onApprove: (id: string) => void
    onReject: (id: string) => void
} 

export function SolicitacoesPendentesCard({solicitacoes, processingId, onApprove, onReject}: SolicitacoesPendentesProps) {
    return (
        <div className="card">
        <h2 className="card-title">Solicitações de Férias</h2>
        {solicitacoes.length === 0 ? (
          <p className="empty-state">Nenhuma solicitação pendente.</p>
        ) : (
          <div className="table-scroll">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Cargo</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Dias</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {solicitacoes.map((r) => (
                  <tr key={r.id}>
                    <td>{r.nome}</td>
                    <td>{r.cargo}</td>
                    <td>{r.inicio}</td>
                    <td>{r.fim}</td>
                    <td>{r.dias} dias</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-approve"
                          onClick={() => onApprove(r.id)}
                          title="Aprovar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${r.id}-approve` ? "Aguarde..." : <><Check size={15} /> Aprovar</>}
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => onReject(r.id)}
                          title="Recusar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${r.id}-reject` ? "Aguarde..." : <><X size={15} /> Recusar</>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
}