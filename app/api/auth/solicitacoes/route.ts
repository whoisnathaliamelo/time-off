// app/api/solicitacoes/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../../lib/session";
import { prisma } from "../../../../lib/prisma";

export async function POST(request: Request) {
  try {
    // 1. Pega os cookies para saber quem está logado
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    // 2. Pega os dados enviados pelo modal
    const body = await request.json();
    const { tipo, dataInicio, dataFim, dias, observacao } = body;

    // 3. Validação básica — garante que os campos obrigatórios vieram
    if (!tipo || !dataInicio || !dataFim || !dias) {
      return NextResponse.json(
        { error: "Dados incompletos. Preencha todos os campos obrigatórios." },
        { status: 400 }
      );
    }

    // 4. Converte o tipo do modal para o formato do banco (enum)
    // No modal: "ferias" ou "folga" (minúsculo)
    // No banco:  "FERIAS" ou "FOLGA"  (maiúsculo, conforme o enum RequestType)
    const tipoEnum = tipo === "ferias" ? "FERIAS" : "FOLGA";

    // 5. Salva a solicitação no banco
    const solicitacao = await prisma.timeOffRequest.create({
      data: {
        type:      tipoEnum,
        startDate: new Date(dataInicio), // converte "YYYY-MM-DD" para Date
        endDate:   new Date(dataFim),
        days:      dias,
        note:      observacao || null,   // observação é opcional
        status:    "PENDENTE",           // sempre começa pendente
        userId:    session.userId,               // ID do funcionário logado
      },
    });

    // 6. Retorna sucesso com os dados salvos
    return NextResponse.json(
      { message: "Solicitação enviada com sucesso!", solicitacao },
      { status: 201 } // 201 = "Created" (recurso criado com sucesso)
    );

  } catch (error) {
    console.error("Erro ao criar solicitação:", error);
    return NextResponse.json(
      { error: "Erro interno no servidor." },
      { status: 500 }
    );
  }
}
