"use client";
import "./dashboard-content.css";
import { useState, useEffect } from "react";
import { Users, UserMinus, Umbrella, Code, Check, X } from "lucide-react";
import { Toast } from "@/components/Toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

async function fetchDashboardMetrics() {
  const response = await fetch('/api/auth/dashboard')
  const data = await response.json()
  return data
}

type FolgaOuFerias = {
  id: string;
  nome: string;
  tipo: string;
  inicio: string;
  fim: string;
}

type SolicitacaoPendente = {
  id: string;
  nome: string;
  cargo: string;
  inicio: string;
  fim: string;
  dias: number;
}

type DashboardMetrics = {
  funcionariosAtivos: number;
  funcionariosInativos: number;
  totalFuncionarios: number;
  ausenciasHoje: number;
  qasInativos: number;
  devsInativos: number;
}
type Aniversariante = {
  nome: string;
  data: string;
  cargo: string;
}

type AusenciasPorMes = {
  mes: string;
  ausencias: number;
}

type SocilitacoesAPI = {
  id: string;
  status: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  user?: {name?: string, department?: string}
}

type FolgasFeriasAPI = {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  user?: {name?: string, department?: string}
}


export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [ausenciasPorMes, setAusenciasPorMes] = useState<AusenciasPorMes[]>([]);
  const [requests, setRequests] = useState<SolicitacaoPendente[]>([]);
  const [folgasEFerias, setFolgasEFerias] = useState<FolgaOuFerias[]>([]);
  const [aniversariantes, setAniversariantes] = useState<Aniversariante[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

  
  async function
    fetchSolicitacoesPendentes() {
    try {
      const res = await fetch("/api/auth/solicitacoes/todas");
      const data = await res.json();
      const pendentes = data.solicitacoes
        .filter((s: SocilitacoesAPI) => s.status === "PENDENTE")
        .map((s: SocilitacoesAPI) => ({
          id: s.id,
          nome: s.user?.name ?? "—",
          cargo: s.user?.department ?? "—",
          inicio: new Date(s.startDate).toLocaleDateString("pt-BR"),
          fim: new Date(s.endDate).toLocaleDateString("pt-BR"),
          dias: s.days,
        }));
      return pendentes;
    } catch(error) {
      console.error("Erro ao buscar solicitações pendentes", error)
      return []
    }
  }

  useEffect(() => {
  async function carregarDados() {
    try {
      const data = await fetchDashboardMetrics();
      setMetrics(data);
      setAusenciasPorMes(data.ausenciasPorMes ?? []);
      setAniversariantes(data.aniversariantesDoMes);
      setFolgasEFerias(
        data.folgasEFeriasDoMes.map((f: FolgasFeriasAPI) => ({
          id: f.id,
          nome: f.user?.name ?? "—",
          tipo: f.type === "FERIAS" ? "Férias" : "Folga",
          inicio: new Date(f.startDate).toLocaleDateString("pt-BR"),
          fim: new Date(f.endDate).toLocaleDateString("pt-BR"),
        }))
      );

      const requests = await fetchSolicitacoesPendentes();
      setRequests(requests);
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard", error);
    }
  }

  carregarDados();
}, []);

  async function handleApprove(id: string) {
    setProcessingId(`${id}-approve`);
    try {
      const res = await fetch(`/api/auth/solicitacoes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APROVADA" }),
      });
      if (res.ok) {
        fetchSolicitacoesPendentes().then(setRequests);
        setToast({ message: "Solicitação aprovada!", type: "success" })
      } else {
        setToast({ message: "Erro ao aprovar. Tente novamente.", type: "error" })
      }
    } catch(error) {
      console.error("Erro ao aprovar solicitação", error)
      setToast({ message: "Erro de conexão. Tente novamente.", type: "error" })
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject(id: string) {
    setProcessingId(`${id}-reject`);
    try {
      const res = await fetch(`/api/auth/solicitacoes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RECUSADA" }),
      });
      if (res.ok) {
        fetchSolicitacoesPendentes().then(setRequests);
        setToast({ message: "Solicitação recusada.", type: "success" })
      } else {
        setToast({ message: "Erro ao recusar. Tente novamente.", type: "error" })
      }
    } catch(error) {
      console.error("Erro ao recusar solicitação", error)
      setToast({ message: "Erro de conexão. Tente novamente.", type: "error" })
    } finally {
    setProcessingId(null);
  }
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
          value={metrics?.funcionariosAtivos ?? 0}
          color="blue"
        />
        <MetricCard
          icon={<UserMinus size={20} />}
          label="Ausências Hoje"
          value={metrics?.ausenciasHoje ?? 0}
          color="orange"
        />
        <MetricCard
          icon={<Umbrella size={20} />}
          label="QAs Inativos"
          value={metrics?.qasInativos ?? 0}
          color="purple"
        />
        <MetricCard
          icon={<Code size={20} />}
          label="Devs Inativos"
          value={metrics?.devsInativos ?? 0}
          color="green"
        />
      </div>

      {/* ---- Gráfico + Aniversariantes ---- */}
      <div className="middle-row">
        {/* Gráfico de ausências por mês */}
        <div className="card chart-card">
          <h2 className="card-title">Ausências por Mês</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ausenciasPorMes} barSize={20}>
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
              <tr key={f.id}>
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
                        disabled={processingId !== null}
                      >
                        {processingId === `${r.id}-approve` ? "Aguarde..." : <><Check size={15} /> Aprovar</>}
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => handleReject(r.id)}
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
        )}
      </div>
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
