"use client"
import { Employee } from "@/types/employee"
import { Trash2 } from "lucide-react"

type DeleteConfirmModalProps = {
    employee: Employee
    processingId: string | null
    onCancel: () => void
    onConfirm: () => void
}

export function DeleteConfirmModal({
    funcionario,
    processingId,
    onCancelar,
    onConfirmar
}:  DeleteConfirmModalProps = {
) {
    return (
                <div className="modal-overlay" onClick={() => onCancelar()}>
          <div className="modal-box modal-box--sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Confirmar Exclusão</h2>
            <p className="modal-text">
              Tem certeza que deseja excluir <strong>{funcionario.nome}</strong> da equipe?
              Esta ação não poderá ser desfeita.
            </p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => onCancelar()}
                disabled={processingId !== null}
              >
                Cancelar
              </button>
              <button
                className="btn-danger"
                onClick={() => onConfirmar()}
                disabled={processingId !== null}
              >
                {processingId ? "Excluindo..." : <><Trash2 size={14} /> Excluir</>}
              </button>
            </div>
          </div>
        </div>
    )
}