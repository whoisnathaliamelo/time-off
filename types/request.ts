export type StatusSolicitacao = "pendente" | "aprovada" | "recusada";
export type TipoSolicitacao = "Férias" | "Folga";

export type Solicitacao = {
  id: string;
  nome: string;
  cargo: string;
  tipo: TipoSolicitacao;
  inicio: string;
  fim: string;
  dias: number;
  status: StatusSolicitacao;
};

export type FiltroSolicitacao = "todas" | StatusSolicitacao;