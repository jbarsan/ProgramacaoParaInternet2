import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/*
 * Proxy do Next.js 16 (substitui o antigo middleware.ts).
 * Protege a rota /meus-wrappeds verificando a presença do cookie 'sb-access-token'
 * antes da renderização da página.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get("sb-access-token")?.value;

  if (!token) {
    const loginUrl = new URL("/?auth=required", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/meus-wrappeds/:path*"],
};
