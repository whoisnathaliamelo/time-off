import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/session"

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("timeoff_session")?.value;
        
        if (!token) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        
        const session = await getSession(token);

        if (!session) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });

        const usuario = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { name: true },
        });

        return NextResponse.json({ name: usuario?.name ?? "Usuário" });
        
    } catch {
        return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }
}