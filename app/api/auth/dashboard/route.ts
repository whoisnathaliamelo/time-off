import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { cookies } from "next/headers";

export async function GET() {
    try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    if (!token) return NextResponse.json({ error: "Não autorizado." }, { status: 401 })

    const session = await getSession(token);

    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Acesso negado." }, { status: 403 })
        
    const funcionariosAtivos = await prisma.user.count({
        where: {
            active: true,
        },
    })
    const funcionariosInativos = await prisma.user.count({
        where:{
            active: false,
        }
    })
    const devsInativos = await prisma.user.count({
        where:{
            active: false,
            cargo: "DEV",
            
            }
        })
        const qasInativos = await prisma.user.count({
            where:{
                active: false,
                cargo: "QA",
            }
        })
    const totalFuncionarios = await prisma.user.count()
    const hoje = new Date();
    const ausenciasHoje = await prisma.timeOffRequest.count({
        where: {
            status: "APROVADA",
            startDate: { lte: hoje },
            endDate: { gte: hoje },
        },
    })

    const agora = new Date();
    const mesAtual = agora.getMonth() + 1;
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const fimMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 0, 23, 59, 59)
    const folgasEFeriasDoMes = await prisma.timeOffRequest.findMany({
        where: {
            status: "APROVADA",
            startDate: { lte: fimMes },
            endDate: { gte: inicioMes },
        },
        include: {
            user: {select: {name: true}},
        },
    })
    const todosComAniversario = await prisma.user.findMany({
        where: {
            active: true,
            birthday: { not: null },
        },
        select: {
            name: true,
            birthday: true,
            cargo: true,
        },
    });

    const aniversariantesDoMes = todosComAniversario
    .filter((u) => u.birthday && u.birthday.getMonth() + 1 === mesAtual)
    .map((u) => ({
        nome: u.name,
        cargo: u.cargo ?? "—",
        data: u.birthday!.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    }));
    const anoAtual = agora.getFullYear();
    const inicioAno = new Date(anoAtual, 0, 1);
    const fimAno = new Date(anoAtual, 11, 31, 23, 59, 59);
    const ausenciasPorMesRaw = await prisma.timeOffRequest.findMany({
        where: {
            status: "APROVADA",
            startDate: { lte: fimAno },
            endDate: { gte: inicioAno },
        },
        select: {
            startDate: true,
        } 
    })
    const meses = ["Jan","Fev","Mar","Abr","Mai","Jun", "Jul","Ago","Set","Out","Nov","Dez"];
    const ausenciasPorMes = meses.map((mes, i) => ({
        mes,
        ausencias:
        ausenciasPorMesRaw.filter( a => a.startDate.getMonth() === i).length,
    }))
    
    return NextResponse.json({ funcionariosAtivos, funcionariosInativos, totalFuncionarios, ausenciasHoje, devsInativos, qasInativos, folgasEFeriasDoMes, aniversariantesDoMes, ausenciasPorMes })
    } catch (error) {
        console.error("Erro ao buscar métricas do Dashboard", error)
        return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
    }
}