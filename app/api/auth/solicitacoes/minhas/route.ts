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
    
    if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

    // Busca todas as solicitações do funcionário logado,
    // ordenadas da mais recente para a mais antiga
    const solicitacoes = await prisma.timeOffRequest.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ solicitacoes }, { status: 200 });

  } catch (error) {
    console.error("Erro ao buscar solicitações:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
