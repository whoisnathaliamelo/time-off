import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Cria o adapter que conecta o Prisma ao PostgreSQL
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

// Lógica do singleton:
// Em produção: cria uma nova instância normalmente.
// Em desenvolvimento: reutiliza a instância que já está no objeto global
//   para evitar múltiplas conexões ao banco durante os hot-reloads do Next.js.
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
