import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("timeoff_session");
    cookieStore.delete("timeoff_user_id")

    return NextResponse.json(
      { message: "Logout efetuado com sucesso." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro ao fazer logout", error)
    return NextResponse.json(
      { message: "Erro ao fazer logout." },
      { status: 500 }
    )
  }
}
