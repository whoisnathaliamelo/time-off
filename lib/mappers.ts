// Tipo bruto que vem da API /api/auth/solicitacoes/todas
export type SolicitacaoAPI = {
  id: string;
  status: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  createdAt?: string;
  user?: { name?: string; department?: string };
};

// Formata para o formato da UI (usado em dashboard e solicitacoes)
export function formatarSolicitacaoParaUI(s: SolicitacaoAPI) {
  return {
    id: s.id,
    nome: s.user?.name ?? "—",
    cargo: s.user?.department ?? "—",
    tipo: s.type === "FERIAS" ? "Férias" : "Folga",
    inicio: new Date(s.startDate).toLocaleDateString("pt-BR"),
    fim: new Date(s.endDate).toLocaleDateString("pt-BR"),
    dias: s.days,
    status:
      s.status === "PENDENTE"
        ? "pendente"
        : s.status === "APROVADA"
        ? "aprovada"
        : ("recusada" as const),
  };
}
