import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Busca somente as aprovadas (para exibir no Gantt)
    const requests = await prisma.timeOffRequest.findMany({
      where: { status: "APROVADA" },
      include: {
        user: {
          select: { name: true, department: true },
        },
      },
      orderBy: { startDate: "asc" },
    });

    const eventos = requests.map((r, i) => ({
      id: i + 1,
      nome: r.user.name,
      departamento: r.user.department ?? "Sem departamento",
      tipo: r.type === "FERIAS" ? "Férias" : "Folga",
      inicio: r.startDate.toISOString().split("T")[0],
      fim: r.endDate.toISOString().split("T")[0],
    }));

    return NextResponse.json({ eventos }, { status: 200 });

  } catch (error) {
    console.error("Erro ao buscar eventos:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
