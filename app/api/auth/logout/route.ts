import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("timeoff_session")?.value;

    // Deleta a sessão do banco se o token existir
    if (token) {
      await prisma.session.delete({ where: { token } });
    }

    // Deleta os cookies
    cookieStore.delete("timeoff_session");
    cookieStore.delete("timeoff_role");

    return NextResponse.json(
      { message: "Logout efetuado com sucesso." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro ao fazer logout", error);
    return NextResponse.json(
      { message: "Erro ao fazer logout." },
      { status: 500 }
    );
  }
}
