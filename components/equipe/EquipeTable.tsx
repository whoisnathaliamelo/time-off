"use client"
import { useState, useRef, useEffect } from "react"
import { Funcionario } from "@/types/funcionario";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

type EquipeTableProps = {
    funcionarios: Funcionario[]
    onEditar: (func: Funcionario) => void
    onExcluir: (func: Funcionario) => void

}

export function EquipeTable({ funcionarios, onEditar, onExcluir }: EquipeTableProps) {

    const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickFora(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setMenuAbertoId(null);
            }

        }

        if (menuAbertoId !== null) {
            document.addEventListener("mousedown", handleClickFora);
        }
        return () => document.removeEventListener("mousedown", handleClickFora);
    }, [menuAbertoId]);

    if (funcionarios.length === 0) {
                return (
                    <p className="empty-state">Nenhum funcionário encontrado.</p>
                )
    }
    return (

          <div className="table-scroll">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Funcionário</th>
                <th>Cargo</th>
                <th>Departamento</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionarios.map((func) => (
                <tr key={func.id}>
                  <td>
                    <div className="team-member">
                      <div className="team-avatar">{func.nome[0]}</div>
                      <div>
                        <p className="team-name">{func.nome}</p>
                        <p className="team-email">{func.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>{func.cargo}</td>
                  <td>{func.departamento}</td>
                  <td>
                    <span className={`team-status-badge team-status-badge--${func.status.toLowerCase()}`}>
                      {func.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell" ref={menuAbertoId === func.id ? dropdownRef : null}>
                      <button
                        className="btn-icon"
                        title="Opções"
                        onClick={() =>
                          setMenuAbertoId(menuAbertoId === func.id ? null : func.id)
                        }
                      >
                        <MoreHorizontal size={16} />
                      </button>

                      {menuAbertoId === func.id && (
                        <div className="dropdown-menu">
                          <button
                            className="dropdown-item"
                            onClick={() => {
                              setMenuAbertoId(null)
                              onEditar(func)
                            }}
                          >
                            <Pencil size={14} />
                            Editar
                          </button>
                          <button
                          className="dropdown-item dropdown-item--danger"
                            onClick={() => {
                            setMenuAbertoId(null)
                            onExcluir(func)
                            }}
                          >    
                            <Trash2 size={14} />
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        
    )

}