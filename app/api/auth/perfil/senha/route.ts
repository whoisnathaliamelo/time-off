import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import bcrypt from "bcryptjs";

export async function PATCH(request: Request) {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get("timeoff_session")?.value

        if (!token) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

        const session = await getSession(token)

        if (!session) return NextResponse.json({ error: "Sessão inválida!" }, { status: 401 })

        const { senhaAtual, novaSenha } = await request.json()

        const usuario = await prisma.user.findUnique({
            where: { id: session.userId }
        })

        if (!usuario) return NextResponse.json({ error: "Usuário não encontrado!" }, { status: 404 })

        const senhaCorreta = await bcrypt.compare(senhaAtual, usuario.passwordHash)

        if (!senhaCorreta) return NextResponse.json({ error: "Senha atual incorreta!" }, { status: 400 })
        
        if (novaSenha.trim().length < 6) return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres." }, { status: 400 })

        const novoHash = await bcrypt.hash(novaSenha, 10);
        await prisma.user.update({
            where: { id: session.userId },
            data: { passwordHash: novoHash }
        })
    
        return NextResponse.json({ message: "Senha alterada com sucesso!" }, { status: 200 });

    } catch (error) {
        console.error("Erro ao alterar senha:", error)
        return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
    } 
}