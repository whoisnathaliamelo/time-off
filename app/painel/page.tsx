"use client";
import "./painel-home.css";
import "../dashboard/dashboard-content.css";

import { useEffect, useState } from "react";
import { CalendarPlus, Clock } from "lucide-react";
import SolicitacaoFeriasModal, {
  type DadosSolicitacao,
} from "./solicitacao-ferias-modal";
import GanttChart, { type Evento } from "../../components/GanttChart";

type StatusSolicitacao = "Pendente" | "Aprovada" | "Recusada";

type Solicitacao = {
  id: string;
  tipo: "Férias" | "Folga";
  inicio: string;   
  fim: string;      
  dias: number;
  status: StatusSolicitacao;
  enviadaEm: string;
};

type SolicitacaoAPI = {
  id: string;
  status: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  createdAt: string;
};

function formatarSolicitacao(s: SolicitacaoAPI): Solicitacao {
  return {
    id: s.id,
    tipo: s.type === "FERIAS" ? "Férias" : "Folga",
    inicio: new Date(s.startDate).toLocaleDateString("pt-BR"),
    fim: new Date(s.endDate).toLocaleDateString("pt-BR"),
    dias: s.days,
    status:
      s.status === "PENDENTE"
        ? "Pendente"
        : s.status === "APROVADA"
        ? "Aprovada"
        : "Recusada",
    enviadaEm: new Date(s.createdAt).toLocaleDateString("pt-BR"),
  };
}

export default function PainelPage() {

  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [eventosGantt, setEventosGantt] = useState<Evento[]>([]);

    async function buscarSolicitacoes() {
    setCarregando(true);
    try {
      const res = await fetch("/api/auth/solicitacoes/minhas");
      const data = await res.json();
      setSolicitacoes((data.solicitacoes ?? []).map(formatarSolicitacao));
    } catch {
      console.error("Erro ao carregar solicitações.");
    } finally {
      setCarregando(false);
    }
  }

    async function buscarEventos() {
    try {
      const res = await fetch("/api/auth/eventos");
      const data = await res.json();
      setEventosGantt(data.eventos);
    } catch {
      console.error("Erro ao carregar eventos do Gantt.");
    }
  }

  useEffect(() => {
    buscarSolicitacoes();
    buscarEventos();
  }, []);

   function handleEnviarSolicitacao(_dados: DadosSolicitacao) {
    setModalAberto(false);
    buscarSolicitacoes();
  }


  const solicitacoesPendentes = solicitacoes.filter(
    (s) => s.status === "Pendente"
  );



  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Meu Painel</h1>

      <div className="painel-quick-actions">
        <button
          id="btn-solicitar-ferias"
          className="btn-quick-action"
          onClick={() => setModalAberto(true)}
        >
          <CalendarPlus size={18} />
          Solicitar Férias
        </button>
      </div>
      <GanttChart eventos={eventosGantt} />
      <div className="card">
        <h2 className="card-title">
          <Clock size={16} style={{ display: "inline", marginRight: 6 }} />
          Minhas Solicitações Pendentes
        </h2>

        {carregando ? (
          <p className="empty-state">Carregando...</p>
        ) : solicitacoesPendentes.length === 0 ? (
          <p className="empty-state">Nenhuma solicitação pendente no momento.</p>
        ) : (
          <div className="table-scroll">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Período</th>
                  <th>Dias</th>
                  <th>Enviada em</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {solicitacoesPendentes.map((s) => (
                  <tr key={s.id}>
                    <td>{s.tipo}</td>
                    <td>{s.inicio} → {s.fim}</td>
                    <td>{s.dias}</td>
                    <td>{s.enviadaEm}</td>
                    <td>
                      <span className="badge badge--pending">{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <SolicitacaoFeriasModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onEnviar={handleEnviarSolicitacao}
      />
    </div>
  );
}
