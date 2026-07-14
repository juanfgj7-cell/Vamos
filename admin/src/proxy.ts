import { NextRequest, NextResponse } from 'next/server';

const ACCESS_COOKIE = 'vamos_admin_access';

export const proxy = (req: NextRequest) => {
  const hasSession = req.cookies.has(ACCESS_COOKIE);
  const isLoginPage = req.nextUrl.pathname.startsWith('/login');

  if (!hasSession && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (hasSession && isLoginPage) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  return NextResponse.next();
};

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
