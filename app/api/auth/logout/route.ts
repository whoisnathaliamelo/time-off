import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("timeoff_session");

  return NextResponse.json(
    { message: "Logout efetuado com sucesso." },
    { status: 200 }
  );
}
