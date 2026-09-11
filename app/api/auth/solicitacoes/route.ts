import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const body = await request.json();
    const { tipo, dataInicio, dataFim, dias, observacao } = body;

    if (!tipo || !dataInicio || !dataFim || !dias) {
      return NextResponse.json(
        { error: "Dados incompletos. Preencha todos os campos obrigatórios." },
        { status: 400 }
      );
    }

    const tipoEnum = tipo === "ferias" ? "FERIAS" : "FOLGA";
    const solicitacao = await prisma.timeOffRequest.create({
      data: {
        type:      tipoEnum,
        startDate: new Date(dataInicio), 
        endDate:   new Date(dataFim),
        days:      dias,
        note:      observacao || null,   
        status:    "PENDENTE",           
        userId:    session.userId,               
      },
    });

    return NextResponse.json(
      { message: "Solicitação enviada com sucesso!", solicitacao },
      { status: 201 } 
    );

  } catch (error) {
    console.error("Erro ao criar solicitação:", error);
    return NextResponse.json(
      { error: "Erro interno no servidor." },
      { status: 500 }
    );
  }
}
