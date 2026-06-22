"use client";
import "./dashboard-content.css";
import { useState, useEffect } from "react";
import { Users, UserMinus, Umbrella, Code, Check, X } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ============================================================
// DADOS MOCKADOS — substitua por fetch() quando tiver a API
// ============================================================

const metricsData = {
  funcionariosAtivos: 48,
  ausencias: 5,
  qasFerias: 3,
  devsFerias: 7,
};

const absenceChartData = [
  { mes: "Jan", ausencias: 4 },
  { mes: "Fev", ausencias: 6 },
  { mes: "Mar", ausencias: 3 },
  { mes: "Abr", ausencias: 8 },
  { mes: "Mai", ausencias: 5 },
  { mes: "Jun", ausencias: 9 },
  { mes: "Jul", ausencias: 12 },
  { mes: "Ago", ausencias: 7 },
  { mes: "Set", ausencias: 4 },
  { mes: "Out", ausencias: 6 },
  { mes: "Nov", ausencias: 3 },
  { mes: "Dez", ausencias: 11 },
];

const aniversariantes = [
  { nome: "Ana Silva", data: "21/05", cargo: "QA" },
  { nome: "Carlos Mendes", data: "24/05", cargo: "Dev" },
  { nome: "Juliana Costa", data: "29/05", cargo: "Dev" },
];

const folgasEFerias = [
  { nome: "Pedro Alves", tipo: "Férias", inicio: "20/05", fim: "03/06" },
  { nome: "Fernanda Lima", tipo: "Folga", inicio: "21/05", fim: "21/05" },
  { nome: "Ricardo Souza", tipo: "Férias", inicio: "23/05", fim: "06/06" },
];

const solicitacoes = [
  {
    id: 1,
    nome: "Mariana Torres",
    cargo: "Dev",
    inicio: "01/06/2026",
    fim: "14/06/2026",
    dias: 14,
    status: "pendente",
  },
  {
    id: 2,
    nome: "Bruno Farias",
    cargo: "QA",
    inicio: "10/06/2026",
    fim: "19/06/2026",
    dias: 10,
    status: "pendente",
  },
  {
    id: 3,
    nome: "Camila Ramos",
    cargo: "Dev",
    inicio: "15/06/2026",
    fim: "28/06/2026",
    dias: 14,
    status: "pendente",
  },
];

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function DashboardPage() {
  // Simula atualização em tempo real das métricas a cada 30 segundos
  // Troque o setInterval por um fetch real quando tiver a API
  const [metrics, setMetrics] = useState(metricsData);
  const [requests, setRequests] = useState(solicitacoes);

  useEffect(() => {
    const interval = setInterval(() => {
      // Aqui você fará: fetch('/api/metrics').then(r => r.json()).then(setMetrics)
      // Por enquanto, apenas mantemos os dados mockados
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  function handleApprove(id: number) {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  function handleReject(id: number) {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="dashboard">
      {/* ---- Título ---- */}
      <h1 className="dashboard-title">Dashboard</h1>

      {/* ---- Métricas ---- */}
      <div className="metrics-grid">
        <MetricCard
          icon={<Users size={20} />}
          label="Funcionários Ativos"
          value={metrics.funcionariosAtivos}
          color="blue"
        />
        <MetricCard
          icon={<UserMinus size={20} />}
          label="Ausências Hoje"
          value={metrics.ausencias}
          color="orange"
        />
        <MetricCard
          icon={<Umbrella size={20} />}
          label="QAs de Férias"
          value={metrics.qasFerias}
          color="purple"
        />
        <MetricCard
          icon={<Code size={20} />}
          label="Devs de Férias"
          value={metrics.devsFerias}
          color="green"
        />
      </div>

      {/* ---- Gráfico + Aniversariantes ---- */}
      <div className="middle-row">
        {/* Gráfico de ausências por mês */}
        <div className="card chart-card">
          <h2 className="card-title">Ausências por Mês</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={absenceChartData} barSize={20}>
              <XAxis
                dataKey="mes"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  fontSize: "0.8rem",
                  backgroundColor: "var(--bg-card)",
                  color: "var(--text-primary)",
                }}
                labelStyle={{
                  color: "var(--text-secondary)",
                }}
              />

              <Bar dataKey="ausencias" fill="#1a56db" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Aniversariantes do mês */}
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
      </div>

      {/* ---- Folgas e Férias do Mês ---- */}
      <div className="card">
        <h2 className="card-title">Folgas e Férias do Mês</h2>
        <table className="simple-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Tipo</th>
              <th>Início</th>
              <th>Fim</th>
            </tr>
          </thead>
          <tbody>
            {folgasEFerias.map((f) => (
              <tr key={f.nome}>
                <td>{f.nome}</td>
                <td>
                  <span className={`badge badge--${f.tipo === "Férias" ? "vacation" : "day-off"}`}>
                    {f.tipo}
                  </span>
                </td>
                <td>{f.inicio}</td>
                <td>{f.fim}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---- Solicitações de Férias ---- */}
      <div className="card">
        <h2 className="card-title">Solicitações de Férias</h2>
        {requests.length === 0 ? (
          <p className="empty-state">Nenhuma solicitação pendente.</p>
        ) : (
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
              {requests.map((r) => (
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
                        onClick={() => handleApprove(r.id)}
                        title="Aprovar"
                      >
                        <Check size={15} />
                        Aprovar
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => handleReject(r.id)}
                        title="Recusar"
                      >
                        <X size={15} />
                        Recusar
                      </button>
                    </div>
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

// ============================================================
// COMPONENTE: Card de métrica
// ============================================================

function MetricCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: "blue" | "orange" | "purple" | "green";
}) {
  return (
    <div className={`card metric-card metric-card--${color}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <p className="metric-value">{value}</p>
        <p className="metric-label">{label}</p>
      </div>
    </div>
  );
}
