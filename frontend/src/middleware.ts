import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value || 
                request.headers.get('authorization')?.replace('Token ', '');
  
  // Routes protégées (pages admin, mais PAS la landing page ni dashboard)
  const protectedRoutes = ['/alerts', '/guardians', '/risk-zones', '/data', '/reports', '/settings', '/profile'];
  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname === route || request.nextUrl.pathname.startsWith(route + '/')
  );
  
  // Routes d'authentification
  const authRoutes = ['/signin', '/signup'];
  const isAuthRoute = authRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  );
  
  // Si c'est une route protégée et pas de token, rediriger vers signin
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }
  
  // Si c'est une route d'auth et token présent, rediriger vers la landing page
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/alerts/:path*',
    '/guardians/:path*',
    '/risk-zones/:path*',
    '/data/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/profile/:path*',
    '/signin',
    '/signup',
  ],
};
