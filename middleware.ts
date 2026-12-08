import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  // 로그인 페이지는 통과
  if (pathname.startsWith('/login')) return NextResponse.next()
  // 쿠키에 Supabase 세션이 없으면 로그인으로
  const hasSession = request.cookies.getAll().some(c => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'))
  if (!hasSession) return NextResponse.redirect(new URL('/login', request.url))
  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/dashboard/:path*'],
}
