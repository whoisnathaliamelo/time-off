// prisma/seed.ts
import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const senhaAdmin     = await bcrypt.hash("12345", 10);
  const senhaFuncionario = await bcrypt.hash("123456", 10);

  // Usuário Admin
  await prisma.user.upsert({
    where:  { email: "supervisor@timeoff.com" },
    update: {},
    create: {
      name:         "Supervisor",
      email:        "supervisor@timeoff.com",
      passwordHash: senhaAdmin,
      role:         "ADMIN",
      department:   "Gestão",
      active:       true,
    },
  });

  // Usuário Funcionário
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

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
