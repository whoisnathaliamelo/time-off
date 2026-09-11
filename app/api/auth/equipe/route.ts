import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma"
import { Prisma } from "@/app/generated/prisma/client"
import { getSession } from "@/lib/session";
import bcrypt from "bcryptjs"; 

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 })

    // Busca todas as solicitações de todos os funcionários,
    // incluindo os dados do usuário (nome e departamento)
    const hoje = new Date();
    const funcionarios = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      where: { active: true },
      select: {
        id: true,
        name: true,
        email: true,
        cargo: true,
        department: true,
        role: true,
        requests: {
        where: {
          status: "APROVADA",
          startDate: { lte: hoje },
          endDate:   { gte: hoje },
        },
          select: { type: true },
      },
    },
    });
    
    const resultado = funcionarios.map((f) => {
    const solAtiva = f.requests[0]; // só pode ter 1 aprovada ao mesmo tempo
    const status = solAtiva?.type === "FERIAS"
      ? "Férias"
      : solAtiva?.type === "FOLGA"
      ? "Folga"
      : "Ativo";
    return { ...f, status };
    });

    return NextResponse.json({ funcionarios: resultado }, { status: 200 });

  } catch (error) {
    console.error("Erro ao buscar funcionarios:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 })

    const body = await request.json();
    const { name, email, department, cargo, password } = body;
    
    if (!name?.trim() || !email?.trim() || !department?.trim() || !cargo?.trim() || !password?.trim()) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 })
    }

    if (password.trim().length < 6) return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres." }, { status: 400 })
  
    const hash = await bcrypt.hash(password, 10);
    const novoFuncionario = await prisma.user.create({
        data:{ name, email, department, cargo, passwordHash: hash
        }
      }) 
      return NextResponse.json({novoFuncionario}, { status: 201 });
    
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"){
      return NextResponse.json(
        { error: "Email ja cadastrado." },
        { status: 409 }
      );
    } 
    console.error("Erro ao adicionar funcionario:", error);
    return NextResponse.json(
      { error: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}