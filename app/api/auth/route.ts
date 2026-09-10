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

    // 1. Gera um token aleatório
    const token = crypto.randomUUID();

    // 2. Define quando expira (24 horas a partir de agora)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

    // 3. Salva a sessão no banco
    await prisma.session.create({
      data: {
        token,
        userId: usuario.id,
        role: usuario.role,
        expiresAt,
      },
    });

    cookieStore.set({
      name: "timeoff_session",
      value: token,       
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    cookieStore.set({
      name: "timeoff_role",
      value: usuario.role, 
      httpOnly: false,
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
