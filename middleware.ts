import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const OWNER_UID = "owner_sk_anisur_rahaman_90210";

export function middleware(request: NextRequest) {
  const adminRoutes = ['/admin', '/admin-panel', '/dashboard', '/settings/admin', '/revenue'];
  
  // Check if current route is a protected admin route
  const isAdminRoute = adminRoutes.some(route => request.nextUrl.pathname.startsWith(route));
  
  if (isAdminRoute) {
    const sessionUid = request.cookies.get('session_uid')?.value;
    
    // Server-side validation: Strictly compare against secure Owner UID
    if (sessionUid !== OWNER_UID) {
      // Immediately redirect to Home Page with access denied flag
      const url = request.nextUrl.clone();
      url.pathname = '/';
      url.searchParams.set('access_denied', 'true');
      return NextResponse.redirect(url);
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
