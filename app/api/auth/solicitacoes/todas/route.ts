import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../../../lib/session";
import { prisma } from "../../../../../lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;
    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })
    const session = await getSession(token);

    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 });

    // Busca todas as solicitações de todos os funcionários,
    // incluindo os dados do usuário (nome e departamento)
    const solicitacoes = await prisma.timeOffRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, department: true },
        },
      },
    });

    return NextResponse.json({ solicitacoes }, { status: 200 });

  } catch (error) {
    console.error("Erro ao buscar solicitações:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
