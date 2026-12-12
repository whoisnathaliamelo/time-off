export type UpcomingTimeOff = {
  id: string;
  nome: string;
  tipo: string;
  inicio: string;
  fim: string;
}

export type PendingRequest = {
  id: string;
  nome: string;
  cargo: string;
  inicio: string;
  fim: string;
  dias: number;
}

export type DashboardMetrics = {
  funcionariosAtivos: number;
  funcionariosInativos: number;
  totalFuncionarios: number;
  ausenciasHoje: number;
  qasInativos: number;
  devsInativos: number;
}
export type Birthday = {
  nome: string;
  data: string;
  cargo: string;
}

export type MonthlyAbsences = {
  mes: string;
  ausencias: number;
}

export type TimeOffAPI = {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  user?: {name?: string, department?: string}
}