import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; 
import bcrypt from "bcryptjs";              
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { login, password } = body;
    const usuario = await prisma.user.findUnique({
      where: { email: login },
    });

    if (!usuario) {
      return NextResponse.json(
        { error: "Login ou senha incorretos" },
        { status: 401 }
      );
    }

    const senhaCorreta = await bcrypt.compare(password, usuario.passwordHash);

    if (!senhaCorreta) {
      return NextResponse.json(
        { error: "Login ou senha incorretos" },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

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
