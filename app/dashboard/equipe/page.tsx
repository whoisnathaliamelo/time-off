"use client";
import "./equipe.css";
import "../dashboard-content.css";
// Reaproveitamos .card, .simple-table, .empty-state do dashboard-content.css

import { useState, useRef, useEffect } from "react";
import { Search, MoreHorizontal, UserPlus, Pencil, Trash2, X } from "lucide-react";
import { Toast } from "@/components/Toast";


// ============================================================
// TIPOS
// ============================================================

type Funcionario = {
  id: string;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  status: "Ativo" | "Férias" | "Folga";
};

type FuncionarioAPI = {
  id: string;
  name: string;
  email: string;
  cargo: string | null;
  department: string | null;
  status: string;
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function EquipePage() {
  // ---- ESTADOS ----
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");

  // Controla qual dropdown de ações está aberto (pelo id do funcionário)
  const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);

  // Controla o modal de adicionar/editar
  const [modalAberto, setModalAberto] = useState(false);
  // Se editandoFunc for null, estamos adicionando. Se tiver um funcionário, estamos editando.
  const [editandoFunc, setEditandoFunc] = useState<Funcionario | null>(null);

  // Controla o modal de confirmação de exclusão
  const [excluindoFunc, setExcluindoFunc] = useState<Funcionario | null>(null);

  // Referência para fechar o dropdown ao clicar fora
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  
  // Paginação
  const [pagina, setPagina] = useState(1);
  const itensPorPagina = 10;
  

  // ---- FECHAR DROPDOWN AO CLICAR FORA ----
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

  // ---- BUSCAR FUNCIONÁRIOS AO CARREGAR ----
  useEffect(() => {
    buscarFuncionarios();
  }, []);

  // ---- CÁLCULO DAS MÉTRICAS ----
  const total = funcionarios.length;
  const ativos = funcionarios.filter((f) => f.status === "Ativo").length;
  const emFerias = funcionarios.filter((f) => f.status === "Férias").length;
  const deFolga = funcionarios.filter((f) => f.status === "Folga").length;

  // ---- FILTRO DE BUSCA ----
  const funcionariosFiltrados = funcionarios.filter((f) => {
    const termo = busca.toLowerCase();
    return (
      f.nome.toLowerCase().includes(termo) ||
      f.cargo.toLowerCase().includes(termo) ||
      f.departamento.toLowerCase().includes(termo)
    );
  });

  const totalPaginas = Math.ceil(funcionariosFiltrados.length / itensPorPagina);
  const funcionariosPaginados = funcionariosFiltrados.slice(
    (pagina - 1) * itensPorPagina,
    pagina * itensPorPagina
  );

  // ---- FUNÇÕES DE AÇÃO ----

  // Abre o modal para EDITAR um funcionário
  function handleEditar(func: Funcionario) {
    setEditandoFunc(func);
    setModalAberto(true);
    setMenuAbertoId(null); // fecha o dropdown
  }

  // Abre a confirmação de exclusão
  function handlePedirExclusao(func: Funcionario) {
    setExcluindoFunc(func);
    setMenuAbertoId(null); // fecha o dropdown
  }

  // Confirma a exclusão e remove da lista
  async function deleteEmployee(employeeId: string) {
    setProcessingId(employeeId);
    try {
    //chamar api para deletar funcionario
    const res = await
    fetch(`/api/auth/equipe/${employeeId}`, {
      method: "DELETE",

    });
    if(res.ok) {
        setFuncionarios((prev) => prev.filter((f) => f.id !== employeeId));
        setExcluindoFunc(null);
        setToast({ message: "Funcionário removido com sucesso!", type: "success" })
      } else {
        setToast({ message: "Erro ao remover funcionário. Tente novamente.", type: "error" })
      }
  } catch (error) {
    console.error("Erro ao remover funcionário", error)
    setToast({ message: "Erro de conexão. Tente novamente.", type: "error" })
  } finally {
    setProcessingId(null);
  }
  }

  // Abre o modal para ADICIONAR um novo funcionário (sem dados pré-preenchidos)
  function handleNovoFuncionario() {
    setEditandoFunc(null);
    setModalAberto(true);
  }

  // Salva os dados do modal (adicionar ou editar)
  async function handleSalvar(dados: Omit<Funcionario, "id"> & { senha?: string }) {
    try {
      if (editandoFunc) {
        // EDITANDO — atualiza o funcionário existente
        const res = await fetch(`/api/auth/equipe/${editandoFunc.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: dados.nome,
            email: dados.email,
            cargo: dados.cargo,
            department: dados.departamento,
            }),
        });
        if (res.ok) {
          buscarFuncionarios();
          setToast({ message: "Funcionário atualizado com sucesso!", type: "success" })
        } else {
          setToast({ message: "Erro ao atualizar funcionário. Tente novamente.", type: "error" })
        }
      } else {
        // ADICIONANDO — cria novo funcionário com senha
        const res = await fetch("/api/auth/equipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: dados.nome,
            email: dados.email,
            password: dados.senha,
            cargo: dados.cargo,
            department: dados.departamento,
          }),
        });
        if (res.ok) {
          buscarFuncionarios();
          setToast({ message: "Funcionário adicionado com sucesso!", type: "success" })
        } else {
          setToast({ message: "Erro ao adicionar funcionário. Tente novamente.", type: "error" })
        }
      }
      setModalAberto(false);
      setEditandoFunc(null);
    } catch(error) {
      console.error("Erro ao salvar funcionário", error)
      setToast({ message: "Erro de conexão. Tente novamente.", type: "error" })
    }
  }

  async function buscarFuncionarios() {
  setCarregando(true);
  try {
    const res = await fetch("/api/auth/equipe");
    const data = await res.json();

    // Converte cada item do banco para o formato da UI
    const lista = data.funcionarios.map((f: FuncionarioAPI) => ({
      id: f.id,               // string (cuid do banco)
      nome: f.name,           // "name" do banco → "nome" da UI
      email: f.email,
      cargo: f.cargo ?? "",   // ?? "" = se vier null, usa string vazia
      departamento: f.department ?? "",  // "department" → "departamento"
      status: (f.status ?? "Ativo") as Funcionario["status"],
    }));

    setFuncionarios(lista);
  } catch {
    console.error("Erro ao carregar funcionários.");
  } finally {
    setCarregando(false);
  }
}


  // ---- RENDERIZAÇÃO ----

  return (
    <div className="dashboard">
      {/* ---- Cabeçalho com título + botão de adicionar ---- */}
      <div className="equipe-header">
        <h1 className="dashboard-title">Equipe</h1>
        <button className="btn-add-employee" onClick={handleNovoFuncionario}>
          <UserPlus size={16} />
          Novo Funcionário
        </button>
      </div>

      {/* ---- Cards de Resumo ---- */}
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

      {/* ---- Card da tabela ---- */}
      <div className="card">
        {/* ---- Barra de Pesquisa ---- */}
        <div className="team-actions">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Buscar por nome, cargo ou departamento..."
              value={busca}
              onChange={(e) => { setBusca(e.target.value); setPagina(1); }}
            />
          </div>
        </div>

        {/* ---- Tabela de Funcionários ---- */}
        {funcionariosFiltrados.length === 0 ? (
          <p className="empty-state">Nenhum funcionário encontrado.</p>
        ) : (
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
              {funcionariosPaginados.map((func) => (
                <tr key={func.id}>
                  {/* Coluna com Avatar + Nome + Email */}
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
                  {/* Coluna de ações com dropdown funcional */}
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

                      {/* Dropdown de ações */}
                      {menuAbertoId === func.id && (
                        <div className="dropdown-menu">
                          <button
                            className="dropdown-item"
                            onClick={() => handleEditar(func)}
                          >
                            <Pencil size={14} />
                            Editar
                          </button>
                          <button
                            className="dropdown-item dropdown-item--danger"
                            onClick={() => handlePedirExclusao(func)}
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
        )}
        {totalPaginas > 1 && (
            <div className="pagination">
                <button
                className="pagination-btn"
                onClick={() => setPagina((p) => p - 1)}
                disabled={pagina === 1}
                >
                ← Anterior
                </button>
                <span className="pagination-info">
                    Página {pagina} de {totalPaginas}
                </span>
                <button
                    className="pagination-btn"
                    onClick={() => setPagina((p) => p + 1)}
                    disabled={pagina === totalPaginas}
                >
                    Próxima →
                </button>
            </div>
        )}
      </div>

      {/* ---- Modal de Adicionar / Editar ---- */}
      {modalAberto && (
        <FuncionarioModal
          funcionario={editandoFunc}
          onSalvar={handleSalvar}
          onFechar={() => {
            setModalAberto(false);
            setEditandoFunc(null);
          }}
        />
      )}

      {/* ---- Modal de Confirmação de Exclusão ---- */}
      {excluindoFunc && (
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
      )}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

// ============================================================
// COMPONENTE: Modal para Adicionar / Editar Funcionário
// ============================================================
// Se recebe um "funcionario", preenche os campos (modo edição).
// Se "funcionario" for null, os campos ficam vazios (modo adição).

function FuncionarioModal({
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

  useEffect(() => {
    setNome(funcionario?.nome ?? "")
    setEmail(funcionario?.email ?? "")
    setSenha("")
    setCargo(funcionario?.cargo ?? "")
    setDepartamento(funcionario?.departamento ?? "")
    setStatus(funcionario?.status ?? "Ativo")
  }, [funcionario])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Validação simples — garante que os campos obrigatórios estão preenchidos
    if (!nome.trim() || !email.trim() || !cargo.trim() || !departamento.trim()) return;
    if (!funcionario && !senha.trim()) return;
    onSalvar({ nome, email, cargo, departamento, status, senha });
  }

  return (
    <div className="modal-overlay" onClick={onFechar}>
      {/* stopPropagation impede que o clique dentro do modal feche ele */}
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
              <input
                id="campo-cargo"
                className="form-input"
                type="text"
                placeholder="Ex: Dev Frontend"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="campo-departamento">Departamento</label>
              <input
                id="campo-departamento"
                className="form-input"
                type="text"
                placeholder="Ex: Engenharia"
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
