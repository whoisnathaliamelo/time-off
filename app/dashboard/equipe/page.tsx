"use client";
import "./equipe.css";
import "../dashboard-content.css";
// Reaproveitamos .card, .simple-table, .empty-state do dashboard-content.css

import { useState, useRef, useEffect } from "react";
import { Search, MoreHorizontal, Plus, UserPlus, Pencil, Trash2, X } from "lucide-react";

// ============================================================
// TIPOS
// ============================================================

type Funcionario = {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  status: "Ativo" | "Férias" | "Folga";
};

// ============================================================
// DADOS MOCKADOS — substitua por fetch() quando tiver a API
// ============================================================

const equipeMock: Funcionario[] = [
  { id: 1, nome: "Ana Silva", email: "ana.silva@timeoff.com", cargo: "QA", departamento: "Engenharia", status: "Folga" },
  { id: 2, nome: "Bruno Farias", email: "bruno.farias@timeoff.com", cargo: "QA", departamento: "Engenharia", status: "Ativo" },
  { id: 3, nome: "Camila Ramos", email: "camila.ramos@timeoff.com", cargo: "Dev Backend", departamento: "Engenharia", status: "Férias" },
  { id: 4, nome: "Daniel Costa", email: "daniel.costa@timeoff.com", cargo: "Dev Frontend", departamento: "Engenharia", status: "Ativo" },
  { id: 5, nome: "Eduarda Lima", email: "eduarda.lima@timeoff.com", cargo: "Tech Lead", departamento: "Engenharia", status: "Ativo" },
  { id: 6, nome: "Fernanda Lima", email: "fernanda.lima@timeoff.com", cargo: "Product Manager", departamento: "Produto", status: "Ativo" },
  { id: 7, nome: "Gabriel Silva", email: "gabriel.silva@timeoff.com", cargo: "Designer", departamento: "Produto", status: "Ativo" },
  { id: 8, nome: "Helena Souza", email: "helena.souza@timeoff.com", cargo: "Recrutadora", departamento: "RH", status: "Ativo" },
  { id: 9, nome: "Igor Martins", email: "igor.martins@timeoff.com", cargo: "Dev Mobile", departamento: "Engenharia", status: "Ativo" },
  { id: 10, nome: "Juliana Costa", email: "juliana.costa@timeoff.com", cargo: "Designer", departamento: "Produto", status: "Férias" },
];

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function EquipePage() {
  // ---- ESTADOS ----
  const [funcionarios, setFuncionarios] = useState(equipeMock);
  const [busca, setBusca] = useState("");

  // Controla qual dropdown de ações está aberto (pelo id do funcionário)
  const [menuAbertoId, setMenuAbertoId] = useState<number | null>(null);

  // Controla o modal de adicionar/editar
  const [modalAberto, setModalAberto] = useState(false);
  // Se editandoFunc for null, estamos adicionando. Se tiver um funcionário, estamos editando.
  const [editandoFunc, setEditandoFunc] = useState<Funcionario | null>(null);

  // Controla o modal de confirmação de exclusão
  const [excluindoFunc, setExcluindoFunc] = useState<Funcionario | null>(null);

  // Referência para fechar o dropdown ao clicar fora
  const dropdownRef = useRef<HTMLDivElement>(null);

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
  function handleConfirmarExclusao() {
    if (excluindoFunc) {
      setFuncionarios((prev) => prev.filter((f) => f.id !== excluindoFunc.id));
      setExcluindoFunc(null);
    }
  }

  // Abre o modal para ADICIONAR um novo funcionário (sem dados pré-preenchidos)
  function handleNovoFuncionario() {
    setEditandoFunc(null);
    setModalAberto(true);
  }

  // Salva os dados do modal (adicionar ou editar)
  function handleSalvar(dados: Omit<Funcionario, "id">) {
    if (editandoFunc) {
      // EDITANDO — atualiza o funcionário existente
      setFuncionarios((prev) =>
        prev.map((f) => (f.id === editandoFunc.id ? { ...f, ...dados } : f))
      );
    } else {
      // ADICIONANDO — cria um novo com id incremental
      const novoId = Math.max(...funcionarios.map((f) => f.id), 0) + 1;
      setFuncionarios((prev) => [...prev, { id: novoId, ...dados }]);
    }
    setModalAberto(false);
    setEditandoFunc(null);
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
        <div className="card summary-card">
          <p className="summary-value" style={{ color: "var(--accent)" }}>{ativos}</p>
          <p className="summary-label">Ativos Hoje</p>
        </div>
        <div className="card summary-card">
          <p className="summary-value" style={{ color: "#16a34a" }}>{emFerias}</p>
          <p className="summary-label">Em Férias</p>
        </div>
        <div className="card summary-card">
          <p className="summary-value" style={{ color: "#ea6c00" }}>{deFolga}</p>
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
              onChange={(e) => setBusca(e.target.value)}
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
              {funcionariosFiltrados.map((func) => (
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
              >
                Cancelar
              </button>
              <button
                className="btn-danger"
                onClick={handleConfirmarExclusao}
              >
                <Trash2 size={14} />
                Excluir
              </button>
            </div>
          </div>
        </div>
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
  onSalvar: (dados: Omit<Funcionario, "id">) => void;
  onFechar: () => void;
}) {
  const [nome, setNome] = useState(funcionario?.nome ?? "");
  const [email, setEmail] = useState(funcionario?.email ?? "");
  const [cargo, setCargo] = useState(funcionario?.cargo ?? "");
  const [departamento, setDepartamento] = useState(funcionario?.departamento ?? "");
  const [status, setStatus] = useState<Funcionario["status"]>(funcionario?.status ?? "Ativo");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Validação simples — garante que os campos obrigatórios estão preenchidos
    if (!nome.trim() || !email.trim() || !cargo.trim() || !departamento.trim()) return;
    onSalvar({ nome, email, cargo, departamento, status });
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
