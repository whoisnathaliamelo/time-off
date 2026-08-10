import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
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
    

    return NextResponse.json({ funcionariosAtivos, funcionariosInativos, totalFuncionarios, ausenciasHoje, devsInativos, qasInativos, folgasEFeriasDoMes })
}