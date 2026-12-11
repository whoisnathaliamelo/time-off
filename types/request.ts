export type RequestStatus = "pendente" | "aprovada" | "recusada";
export type RequestType = "Férias" | "Folga";

export type TimeOffRequest = {
  id: string;
  nome: string;
  cargo: string;
  tipo: RequestType;
  inicio: string;
  fim: string;
  dias: number;
  status: RequestStatus;
};

export type RequestFilter = "todas" | RequestStatus;