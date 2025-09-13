import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Get the pathname of the request (e.g. /, /dashboard/donor)
  const path = request.nextUrl.pathname

  // Define public paths that don't require authentication
  const publicPaths = ["/", "/login", "/register", "/features", "/about", "/contact"]

  // Check if the path is public
  const isPublicPath = publicPaths.includes(path)

  // Get the user token from localStorage (this would be handled differently in a real app)
  // For now, we'll let the client-side handle the authentication logic

  // Allow all requests to pass through - client-side auth will handle redirects
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
