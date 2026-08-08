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

    return NextResponse.json({ funcionariosAtivos, funcionariosInativos, totalFuncionarios, ausenciasHoje, devsInativos, qasInativos })
}