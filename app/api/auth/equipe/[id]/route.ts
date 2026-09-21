import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client"
import { getSession } from "@/lib/session";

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

    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 })

    const { name, email, department, cargo, birthday } = await request.json(); 

    if (!name?.trim() || !email?.trim() || !department?.trim() || !cargo?.trim()) return NextResponse.json({ error: "Todos os campos são obrigatórios." }, { status: 400 })

    const funcionario = await prisma.user.update({
      where: { id },
      data: { name, email, department, cargo, birthday: birthday ? new Date(birthday) : null },
    });

    return NextResponse.json({ funcionario }, { status: 200 });

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return NextResponse.json(
            { error: "Este email já está cadastrado." },
            { status: 400 }
        );
    }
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
        const token = cookieStore.get("timeoff_session")?.value;

        if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

        const session = await getSession(token);

        if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 })
            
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