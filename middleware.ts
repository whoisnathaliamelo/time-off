import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    const sessionCookie = request.cookies.get('timeoff_session')
    
  const { pathname } = request.nextUrl

  const role = request.cookies.get('timeoff_role')?.value

  if ((pathname.startsWith("/dashboard") || pathname.startsWith("/painel")) && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (pathname.startsWith("/painel") && role === "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  if (pathname.startsWith("/dashboard") && role === "EMPLOYEE") {
    return NextResponse.redirect(new URL("/painel", request.url))
  }

  if (pathname === '/login' && sessionCookie) {
    const destino = role === "ADMIN" ? "/dashboard" : "/painel"
    return NextResponse.redirect(new URL(destino, request.url))
  }

  if (pathname === '/') {
    if (sessionCookie) {
      const destino = role === "ADMIN" ? "/dashboard" : "/painel"
      return NextResponse.redirect(new URL(destino, request.url))
    } else {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/dashboard/:path*',
    '/painel/:path*',
  ]
}
