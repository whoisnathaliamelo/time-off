"use client"
import { useState, useEffect } from "react"
import { X } from "lucide-react"
import type { Funcionario } from "@/types/funcionario"

const CARGOS = ["DEV", "QA"];

export function FuncionarioModal({
  funcionario,
  onSalvar,
  onFechar,
}: {
  funcionario: Funcionario | null;
  onSalvar: (dados: Omit<Funcionario, "id"> & { senha?: string }) => void;
  onFechar: () => void;
}) {
  const [nome, setNome] = useState(funcionario?.nome ?? "");
  const [email, setEmail] = useState(funcionario?.email ?? "");
  const [senha, setSenha] = useState("");
  const [cargo, setCargo] = useState(funcionario?.cargo ?? "");
  const [departamento, setDepartamento] = useState(funcionario?.departamento ?? "");
  const [status, setStatus] = useState<Funcionario["status"]>(funcionario?.status ?? "Ativo");
  const [aniversario, setAniversario] = useState(funcionario?.aniversario ?? "");

  useEffect(() => {
    setNome(funcionario?.nome ?? "")
    setEmail(funcionario?.email ?? "")
    setSenha("")
    setCargo(funcionario?.cargo ?? "")
    setDepartamento(funcionario?.departamento ?? "")
    setStatus(funcionario?.status ?? "Ativo")
    setAniversario(funcionario?.aniversario ?? "")
  }, [funcionario])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim() || !cargo.trim() || !departamento.trim()) return;
    if (!funcionario && !senha.trim()) return;
    onSalvar({ nome, email, cargo, departamento, status, senha, aniversario});
  }

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {funcionario ? "Editar Funcionário" : "Novo Funcionário"}
          </h2>
          <button className="btn-icon" onClick={onFechar} title="Fechar">
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="campo-nome">Nome</label>
            <input
              id="campo-nome"
              className="form-input"
              type="text"
              placeholder="Nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="campo-email">Email</label>
            <input
              id="campo-email"
              className="form-input"
              type="email"
              placeholder="email@timeoff.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="campo-cargo">Cargo</label>
              <select
                id="campo-cargo"
                className="form-input"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                required
              >
                <option value="" disabled>Selecione...</option>
                {cargo && !CARGOS.includes(cargo) && <option value={cargo}>{cargo}</option>}
                {CARGOS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="campo-departamento">Departamento</label>
              <input
                id="campo-departamento"
                className="form-input"
                type="text"
                placeholder="Ex: Ponto"
                value={departamento}
                onChange={(e) => setDepartamento(e.target.value)}
                required
              />   
            </div>
          </div>

          {!funcionario && (
            <div className="form-group">
              <label className="form-label" htmlFor="campo-senha">Senha inicial</label>
              <input
                id="campo-senha"
                className="form-input"
                type="password"
                placeholder="Senha provisória"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="campo-status">Status</label>
            <select
              id="campo-status"
              className="form-input"
              value={status}
              onChange={(e) => setStatus(e.target.value as Funcionario["status"])}
            >
              <option value="Ativo">Ativo</option>
              <option value="Férias">Férias</option>
              <option value="Folga">Folga</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="campo-aniversario">
              Aniversário <span style={{ fontWeight: 400, opacity: 0.6 }}>(opcional)</span>
            </label>
            <input
              id="campo-aniversario"
              className="form-input"
              type="date"
              value={aniversario}
              onChange={(e) => setAniversario(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onFechar}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {funcionario ? "Salvar Alterações" : "Adicionar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}