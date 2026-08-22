import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../../../lib/session";
import { prisma } from "../../../../../lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;
    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })
    
    const session = await getSession(token);
    
    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    
    const { status } = await request.json(); // "APROVADA" ou "RECUSADA"

    if (!["APROVADA", "RECUSADA"].includes(status)) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }

    const solicitacao = await prisma.timeOffRequest.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ solicitacao }, { status: 200 });

  } catch (error) {
    console.error("Erro ao atualizar solicitação:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
