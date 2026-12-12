export type EmployeeStatus = "Ativo" | "Férias" | "Folga";

export type Employee = {
  id: string;
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  status: EmployeeStatus;
  aniversario?: string;
};

export type EmployeeAPI = {
  id: string;
  name: string;
  email: string;
  cargo: string | null;
  department: string | null;
  status: string;
  birthday?: string | null;
};