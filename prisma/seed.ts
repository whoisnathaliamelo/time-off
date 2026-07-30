// ─────────────────────────────────────────────────────────────────────────────
// prisma/seed.ts
//
// O "seed" é um script de população inicial do banco de dados.
// Serve para criar dados de teste/exemplo assim que o banco é criado.
// Você roda com: npx prisma db seed
// ─────────────────────────────────────────────────────────────────────────────

// Carrega as variáveis do .env (DATABASE_URL, etc.)
import "dotenv/config";

// Importa o PrismaClient — o objeto que usamos para interagir com o banco.
// Esse caminho existe porque no schema.prisma definimos: output = "../app/generated/prisma"
// O "/client" no final é o entrypoint gerado pelo Prisma v7.
import { PrismaClient } from "../app/generated/prisma/client";

// Driver adapter: no Prisma v7, para bancos SQL (PostgreSQL, MySQL etc.),
// é obrigatório usar um "adapter" que faz a ponte entre o Prisma e o driver do banco.
// PrismaPg usa o driver "pg" (driver oficial do PostgreSQL para Node.js).
import { PrismaPg } from "@prisma/adapter-pg";

// bcrypt é uma biblioteca para criar hashes de senha de forma segura.
// NUNCA guardamos senha em texto puro — sempre em hash.
import bcrypt from "bcryptjs";

// Cria o adapter passando a connection string do banco.
// O "!" no final diz ao TypeScript: "confio que essa variável não é undefined"
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

// Cria o client Prisma passando o adapter.
// É por esse objeto "prisma" que fazemos todas as operações no banco:
// prisma.user.findMany(), prisma.user.create(), etc.
const prisma = new PrismaClient({ adapter });

async function main() {
  // Gera os hashes das senhas antes de salvar no banco
  // O número 10 é o "salt rounds" — quanto maior, mais seguro e mais lento
  const senhaAdmin      = await bcrypt.hash("12345", 10);
  const senhaFuncionario = await bcrypt.hash("123456", 10);

  // ── Usuário Admin ─────────────────────────────────────────────────────────
  // "upsert" = INSERT ou UPDATE
  //   - Se já existe um registro com esse email (where), apenas atualiza (update)
  //   - Se não existe, cria um novo (create)
  // Isso garante que rodar o seed várias vezes não duplica os dados
  await prisma.user.upsert({
    where:  { email: "supervisor@timeoff.com" },
    update: {}, // não altera nada se já existir
    create: {
      name:         "Supervisor",
      email:        "supervisor@timeoff.com",
      passwordHash: senhaAdmin,
      role:         "ADMIN",
      department:   "Gestão",
      active:       true,
    },
  });

  // ── Usuário Funcionário ───────────────────────────────────────────────────
  await prisma.user.upsert({
    where:  { email: "funcionario@timeoff.com" },
    update: {},
    create: {
      name:         "Funcionário",
      email:        "funcionario@timeoff.com",
      passwordHash: senhaFuncionario,
      role:         "EMPLOYEE",
      department:   "Dev",
      active:       true,
    },
  });

  console.log("✅ Seed concluído — usuários criados!");
}

// Roda a função principal e, ao final, desconecta do banco
main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
