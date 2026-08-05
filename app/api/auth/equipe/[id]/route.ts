import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "../../../../../lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("timeoff_session")?.value;

    // Somente ADMIN pode aprovar/recusar
    if (session !== "ADMIN") {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }

    const { name, email, department, cargo } = await request.json(); // "APROVADA" ou "RECUSADA"

    const funcionario = await prisma.user.update({
      where: { id },
      data: { name, email, department, cargo },
    });

    return NextResponse.json({ funcionario }, { status: 200 });

  } catch (error) {
    console.error("Erro ao atualizar funcionario:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("timeoff_session")?.value;

        if (session !== "ADMIN") {
            return NextResponse.json({ error: "Acesso negado." }, { status: 403 })
        }
            
            await prisma.user.update({
                where: { id },
                data: { active: false },
            })
            return NextResponse.json(
              { message: "Funcionário desativado com sucesso." },
              { status: 200 }
            );

    } catch (error) { 
        console.error("Erro ao desativar funcionário:", error);
        return NextResponse.json({ error: "Erro interno." }, { status: 500 });
    }

}