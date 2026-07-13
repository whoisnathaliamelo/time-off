"use client";
import "./painel-home.css";
import "../dashboard/dashboard-content.css";

import { CalendarPlus, CalendarCheck, CalendarClock, Plane } from "lucide-react";
import Link from "next/link";

// ============================================================
// DADOS MOCKADOS — substitua por fetch() quando tiver a API
// ============================================================

const saldoFerias = {
  totalAnual: 30,
  diasUsados: 16,
  diasDisponiveis: 14,
};

const proximasFerias = {
  inicio: "15/07/2026",
  fim: "28/07/2026",
  dias: 14,
  status: "Aprovada" as const,
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function PainelPage() {
  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Início</h1>

      {/* ---- Cards de Saldo de Férias ---- */}
      <div className="painel-summary-grid">
        <div className="card summary-card summary-card--total">
          <div className="painel-metric-icon">
            <CalendarCheck size={20} />
          </div>
          <p className="summary-value">{saldoFerias.totalAnual}</p>
          <p className="summary-label">Dias Totais no Ano</p>
        </div>
        <div className="card summary-card summary-card--used">
          <div className="painel-metric-icon painel-metric-icon--used">
            <CalendarClock size={20} />
          </div>
          <p className="summary-value">{saldoFerias.diasUsados}</p>
          <p className="summary-label">Dias Utilizados</p>
        </div>
        <div className="card summary-card summary-card--available">
          <div className="painel-metric-icon painel-metric-icon--available">
            <CalendarPlus size={20} />
          </div>
          <p className="summary-value">{saldoFerias.diasDisponiveis}</p>
          <p className="summary-label">Dias Disponíveis</p>
        </div>
      </div>

      {/* ---- Card de Próximas Férias ---- */}
      <div className="card painel-next-vacation">
        <div className="next-vacation-header">
          <h2 className="card-title">
            <Plane size={18} />
            Próximas Férias
          </h2>
          <span className="next-vacation-badge">
            {proximasFerias.status}
          </span>
        </div>
        <div className="next-vacation-details">
          <div className="next-vacation-dates">
            <p className="next-vacation-range">
              {proximasFerias.inicio} → {proximasFerias.fim}
            </p>
            <p className="next-vacation-days">{proximasFerias.dias} dias</p>
          </div>
        </div>
      </div>

      {/* ---- Ação Rápida ---- */}
      <div className="painel-quick-actions">
        <Link href="/painel/solicitacoes" className="btn-quick-action">
          <CalendarPlus size={18} />
          Solicitar Férias
        </Link>
      </div>
    </div>
  );
}
