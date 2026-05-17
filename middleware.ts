import {NextResponse} from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    //  Pega o cookie da sessão do navegador 
    const sessionCookie = get('timeoff_session')
}