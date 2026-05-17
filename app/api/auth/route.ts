import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        // Pega os dados do formulário
        const body = await request.json()
        const { login, password } = body 

        // Valida as credenciais
        if (login === "admin" && password === "password") {
            
            // Cria o cookie se o login estiver correto
            const cookieStore = await cookies()
            
            cookieStore.set({
                name: 'timeoff_session',
                value: 'autenticado_com_sucesso',
                httpOnly: true, // Segurança contra ataques XSS
                path: '/',
                maxAge: 60 * 60 * 24 // 1 dia de duração
            })

            // Responde com sucesso
            return NextResponse.json({ message: 'Login efetuado com sucesso!' }, { status: 200 })
            
        } else {
            // Responde se a senha ou login estiverem errados
            return NextResponse.json(
                { error: 'Login ou senha incorretos' },
                { status: 401 }
            )
        }

    } catch (error) {
        // Responde se o servidor falhar
        return NextResponse.json(
            { error: 'Erro interno no servidor' },
            { status: 500 }
        )
    }
}