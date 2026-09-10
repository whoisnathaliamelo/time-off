import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    //  Pega o cookie da sessão do navegador
    const sessionCookie = request.cookies.get('timeoff_session')
    
// Rota atual que o usuário está tentando acessar 
  const { pathname } = request.nextUrl

  // O valor do cookie agora é o papel: "ADMIN" ou "EMPLOYEE"
  const role = request.cookies.get('timeoff_role')?.value

  // ---- Rotas protegidas: sem cookie → login ----
  if ((pathname.startsWith("/dashboard") || pathname.startsWith("/painel")) && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // ---- Impede acesso cruzado entre papéis ----
  // Admin tentando acessar /painel → volta pro dashboard
  if (pathname.startsWith("/painel") && role === "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Funcionário tentando acessar /dashboard → volta pro painel
  if (pathname.startsWith("/dashboard") && role === "EMPLOYEE") {
    return NextResponse.redirect(new URL("/painel", request.url))
  }

  // ---- Usuário logado tentando acessar /login → redireciona ----
  if (pathname === '/login' && sessionCookie) {
    const destino = role === "ADMIN" ? "/dashboard" : "/painel"
    return NextResponse.redirect(new URL(destino, request.url))
  }

  // Se o usuario está acessando a raiz "/" e já está logado, vai pro dashboard, se não, vai para o login
  if (pathname === '/') {
    if (sessionCookie) {
      const destino = role === "ADMIN" ? "/dashboard" : "/painel"
      return NextResponse.redirect(new URL(destino, request.url))
    } else {
      return NextResponse.redirect(new URL('/login', request.url))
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
    '/dashboard/:path*',
    '/painel/:path*', // Nova rota protegida
  ]
}
