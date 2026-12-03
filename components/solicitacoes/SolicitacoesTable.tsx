"use client"
import { Solicitacao } from "@/types/solicitacao";
import { Check } from "lucide-react";
import { X } from "lucide-react";

type SolicitacoesTableProps = {
    solicitacoes: Solicitacao[];
    carregando: boolean;
    processingId: string | null;
    onAtualizarStatus: (id:string, novoStatus: "APROVADA" | "RECUSADA") => void;
}

export function SolicitacoesTable({
    solicitacoes,
    carregando,
    processingId,
    onAtualizarStatus,
}: SolicitacoesTableProps) {
    if (carregando)
    return (
          <p className="empty-state">Carregando...</p>
        ) 
    if (solicitacoes.length === 0 ?)
        return(
          <p className="empty-state">Nenhuma solicitação encontrada.</p>
        )  (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Cargo</th>
                <th>Tipo</th>
                <th>Início</th>
                <th>Fim</th>
                <th>Dias</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {solicitacoes.map((s) => (
                <tr key={s.id}>
                  <td>{s.nome}</td>
                  <td>{s.cargo}</td>
                  <td>
                    <span
                      className={`badge badge--${
                        s.tipo === "Férias" ? "vacation" : "day-off"
                      }`}
                    >
                      {s.tipo}
                    </span>
                  </td>
                  <td>{s.inicio}</td>
                  <td>{s.fim}</td>
                  <td>{s.dias} dias</td>
                  <td>
                    <span className={`status-badge status-badge--${s.status}`}>
                      {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    </span>
                  </td>
                  <td>
                    {s.status === "pendente" ? (
                      <div className="action-buttons">
                        <button
                          className="btn-approve"
                          onClick={() => onAtualizarStatus(s.id, "APROVADA")}
                          title="Aprovar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${s.id}-APROVADA` ? "Aguarde..." : <><Check size={15} /> Aprovar</>}
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => onAtualizarStatus(s.id, "RECUSADA")}
                          title="Recusar"
                          disabled={processingId !== null}
                        >
                          {processingId === `${s.id}-RECUSADA` ? "Aguarde..." : <><X size={15} /> Recusar</>}

                        </button>
                      </div>
                    ) : (
                      <span className="no-action">—</span>
                    )}
                  </td>
                </tr>
                
              ))}
            </tbody>
              </table>
        )}
        
    

