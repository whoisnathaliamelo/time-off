import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const USUARIOS = [
  { login: "admin", password: "password", role: "admin" },
  { login: "funcionario", password: "password", role: "funcionario" },
];

export async function POST(request: Request) {
    try {
      // Pega os dados do formulário
    const body = await request.json()
    const { login, password } = body

    // Procura o usuário na lista
    const usuario = USUARIOS.find(
      (u) => u.login === login && u.password === password
    );

    if (usuario) {
      const cookieStore = await cookies()

      // Salva o PAPEL do usuário no cookie (não mais um texto fixo)
      cookieStore.set({
        name: 'timeoff_session',
        value: usuario.role, // "admin" ou "funcionario"
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24,
      })

      return NextResponse.json(
        { message: 'Login efetuado com sucesso!', role: usuario.role },
        { status: 200 }
      )
    } else {
      return NextResponse.json(
        { error: 'Login ou senha incorretos' },
        { status: 401 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro interno no servidor' },
      { status: 500 }
    )
  }
}