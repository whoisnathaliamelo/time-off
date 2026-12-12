export type StatusFuncionario = "Ativo" | "Férias" | "Folga";

export type Funcionario = {
  id: string;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  status: StatusFuncionario;
  aniversario?: string;
};

export type FuncionarioAPI = {
  id: string;
  name: string;
  email: string;
  cargo: string | null;
  department: string | null;
  status: string;
  birthday?: string | null;
};