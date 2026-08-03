import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma"; // importa o singleton que criamos
import bcrypt from "bcryptjs";               // para comparar a senha com o hash

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { login, password } = body;
    // "login" aqui é o email digitado no formulário

    // 1. Busca o usuário no banco pelo email
    //    findUnique retorna o usuário ou null se não encontrar
    const usuario = await prisma.user.findUnique({
      where: { email: login },
    });

    // 2. Se não encontrou o usuário, retorna erro
    if (!usuario) {
      return NextResponse.json(
        { error: "Login ou senha incorretos" },
        { status: 401 }
      );
    }

    // 3. Compara a senha digitada com o hash guardado no banco
    //    bcrypt.compare retorna true ou false
    const senhaCorreta = await bcrypt.compare(password, usuario.passwordHash);

    if (!senhaCorreta) {
      return NextResponse.json(
        { error: "Login ou senha incorretos" },
        { status: 401 }
      );
    }

    // 4. Se chegou aqui, login e senha estão corretos!
    //    Salva o papel do usuário no cookie de sessão
    const cookieStore = await cookies();
    cookieStore.set({
      name: "timeoff_session",
      value: usuario.role, // "ADMIN" ou "EMPLOYEE" — vem do banco
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24, // expira em 24 horas
    });
    
    cookieStore.set({
  name: "timeoff_user_id",
  value: usuario.id,   // o ID único do usuário no banco
  httpOnly: true,
  path: "/",
  maxAge: 60 * 60 * 24,
});

    return NextResponse.json(
      { message: "Login efetuado com sucesso!", role: usuario.role },
      { status: 200 }
    );

  } catch (error) {
    console.error("Erro no login:", error);
    return NextResponse.json(
      { error: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}
