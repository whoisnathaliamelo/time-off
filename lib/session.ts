import { prisma } from "./prisma";

export async function getSession(token: string) {
  return await prisma.session.findUnique({
    where: { token,
    expiresAt: { gte: new Date() } },
  });
}
