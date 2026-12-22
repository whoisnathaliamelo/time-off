# TimeOff

> Sistema de gestão de férias e folgas para equipes, com painel do colaborador e dashboard do gestor.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=flat&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

---

## Sobre o projeto

O **TimeOff** centraliza as solicitações de férias e folgas de uma empresa. O colaborador faz o pedido pelo seu painel, e o gestor aprova ou recusa pelo dashboard, onde também acompanha métricas e o calendário de ausências da equipe.

É uma aplicação **fullstack** em Next.js (App Router): o front-end, as rotas de API e o acesso ao banco PostgreSQL via Prisma ficam no mesmo projeto.

## Funcionalidades

### Colaborador (`/painel`)
- Solicitar férias ou folga, com período e observação
- Acompanhar o status das solicitações (pendente, aprovada, recusada)
- Alterar a própria senha

### Gestor (`/dashboard`)
- Métricas da equipe e gráfico de ausências
- Aprovar ou recusar solicitações pendentes
- Ver quem está de férias ou de folga e os aniversariantes do mês
- Calendário de ausências
- Gestão da equipe (cadastro, edição e remoção de colaboradores)

### Geral
- Autenticação com senha criptografada (bcrypt) e sessão via cookie
- Controle de acesso por perfil (`ADMIN` / `EMPLOYEE`) com middleware
- Modo escuro

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Lucide |
| Back-end | Next.js Route Handlers (API REST), bcryptjs |
| Banco de dados | PostgreSQL + Prisma ORM 7 |

## Modelo de dados

```
User ──< TimeOffRequest
User ──< Session

Role:          ADMIN | EMPLOYEE
RequestType:   FERIAS | FOLGA
RequestStatus: PENDENTE | APROVADA | RECUSADA
```

## Principais rotas da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth` | Login |
| `POST` | `/api/auth/logout` | Logout |
| `GET` | `/api/auth/me` | Usuário autenticado |
| `GET` | `/api/auth/dashboard` | Métricas do dashboard |
| `POST` | `/api/auth/solicitacoes` | Criar solicitação |
| `GET` | `/api/auth/solicitacoes/minhas` | Solicitações do colaborador |
| `GET` | `/api/auth/solicitacoes/todas` | Todas as solicitações (gestor) |
| `PATCH` | `/api/auth/solicitacoes/:id` | Aprovar / recusar |
| `GET` / `POST` | `/api/auth/equipe` | Listar / cadastrar colaboradores |
| `PATCH` / `DELETE` | `/api/auth/equipe/:id` | Editar / remover colaborador |
| `GET` | `/api/auth/eventos` | Eventos do calendário |
| `PATCH` | `/api/auth/perfil/senha` | Alterar senha |

## Como rodar

**Pré-requisitos:** Node.js 20+ e um banco PostgreSQL.

```bash
git clone https://github.com/whoisnathaliamelo/time-off.git
cd time-off
npm install
```

Crie um arquivo `.env` na raiz:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/timeoff"
```

Crie as tabelas, popule o banco e suba o servidor:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Acesse http://localhost:3000.

**Usuários de teste (criados pelo seed):**

| Perfil | E-mail | Senha |
|---|---|---|
| Gestor | `supervisor@timeoff.com` | `12345` |
| Colaborador | `funcionario@timeoff.com` | `123456` |

---

Desenvolvido por [Nathalia Melo](https://github.com/whoisnathaliamelo).
