import {NextResponse} from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    //  Pega o cookie da sessão do navegador 
    const sessionCookie = request.cookies.get('timeoff_session')

    // Rota atual que o usuário está tentando acessar 
    const { pathname } = request.nextUrl

    // Se o usuário está tentando acessar o /dashboard (ou subrotas) e NÃO tem o cookie, redireciona ele para o login

    if (pathname.startsWith("/dashboard") && !sessionCookie) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    // Se o usuário já está logado (tem o cookie) e tenta acessar a pagina de login, redireciona ele para o dashboard

    if (pathname === '/login' && sessionCookie) {
        return NextResponse.redirect(new URL ('/dashboard', request.url))
    }

    // Se o usuario está acessando a raiz "/" e já está logado, vai pro dashboard, se não, vai para o login

    if (pathname === '/') {
        if (sessionCookie) {
         return NextResponse.redirect(new URL ('/dashboard', request.url))
        } else {
            return NextResponse.redirect(new URL ('login', request.url))
     }
    }

    // Permite que a requisão continue normalmente 
    return NextResponse.next()
}

// Configura em quais rotas esse "segurança" deve atuar

export const config = {
    matcher: [
        '/',
        '/login',
        '/dashboard/:path*' // aplica ao /dashboard e tudo que vier depois dele
    ]
}