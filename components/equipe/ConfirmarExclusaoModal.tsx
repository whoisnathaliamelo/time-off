"use client"
import { Funcionario } from "@/types/funcionario"
import { Trash2 } from "lucide-react"

type ConfirmarExclusaoModalProps = {
    funcionario: Funcionario
    processingId: string
    onCancelar: () => void
    onConfirmar: () => void
}

export function ConfirmarExclusaoModal({
    funcionario,
    processingId,
    onCancelar,
    onConfirmar
}: ConfirmarExclusaoModalProps) {
    return (
                <div className="modal-overlay" onClick={() => setExcluindoFunc(null)}>
          <div className="modal-box modal-box--sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Confirmar Exclusão</h2>
            <p className="modal-text">
              Tem certeza que deseja excluir <strong>{excluindoFunc.nome}</strong> da equipe?
              Esta ação não poderá ser desfeita.
            </p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setExcluindoFunc(null)}
                disabled={processingId !== null}
              >
                Cancelar
              </button>
              <button
                className="btn-danger"
                onClick={() => deleteEmployee(excluindoFunc.id)}
                disabled={processingId !== null}
              >
                {processingId ? "Excluindo..." : <><Trash2 size={14} /> Excluir</>}
              </button>
            </div>
          </div>
        </div>
    )
}