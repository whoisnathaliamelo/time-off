"use client";
import "./equipe.css";
import "../dashboard-content.css";
// Reaproveitamos .card, .simple-table, .page-title, .empty-state
import { useState } from "react";
import { Search, MoreHorizontal } from "lucide-react";

// ============================================================
// TIPOS E DADOS MOCKADOS
// ============================================================
type Funcionario = {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  status: "Ativo" | "Férias" | "Folga";
};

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
  const [busca, setBusca] = useState("");

  // ---- CÁLCULO DAS MÉTRICAS ----
  const total = equipeMock.length;
  const ativos = equipeMock.filter(f => f.status === "Ativo").length;
  const emFerias = equipeMock.filter(f => f.status === "Férias").length;
  const deFolga = equipeMock.filter(f => f.status === "Folga").length;

  // ---- FILTRO DE BUSCA ----
  // Filtra por nome, cargo ou departamento ignorando maiúsculas/minúsculas
  const funcionariosFiltrados = equipeMock.filter((f) => {
    const termo = busca.toLowerCase();
    return (
      f.nome.toLowerCase().includes(termo) ||
      f.cargo.toLowerCase().includes(termo) ||
      f.departamento.toLowerCase().includes(termo)
    );
  });

  return (
    <div>
      <h1 className="page-title">Equipe</h1>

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
                    {/* Badge dinâmico de acordo com o status */}
                    <span className={`team-status-badge team-status-badge--${func.status.toLowerCase()}`}>
                      {func.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn-icon" title="Opções">
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
