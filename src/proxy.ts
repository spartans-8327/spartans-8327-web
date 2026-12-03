import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

// Con o sin prefijo de idioma: /agora/admin, /es/agora/admin, /en/agora/admin
// (y cualquier subruta). Protegido con autenticación básica — ver más abajo.
const ADMIN_PATH = /^\/(?:(?:es|en)\/)?agora\/admin(?:\/.*)?$/;

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  // Buffer de distinto tamaño: timingSafeEqual lanzaría en vez de comparar.
  // Esto filtra la longitud por tiempo, pero no importa aquí: solo protege
  // un panel de lectura interno, no una cuenta con datos de terceros.
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function checkAdminAuth(request: NextRequest): NextResponse | null {
  const user = process.env.AGORA_ADMIN_USER;
  const password = process.env.AGORA_ADMIN_PASSWORD;
  if (!user || !password) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(auth.slice(6), "base64").toString("utf-8");
      const sep = decoded.indexOf(":");
      const givenUser = sep === -1 ? decoded : decoded.slice(0, sep);
      const givenPassword = sep === -1 ? "" : decoded.slice(sep + 1);
      if (safeEqual(givenUser, user) && safeEqual(givenPassword, password)) {
        return null; // autenticado: dejar pasar
      }
    } catch {
      // credenciales mal codificadas: se trata igual que no autenticado
    }
  }

  return new NextResponse("Autenticación requerida", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Agora admin"' },
  });
}

export default function proxy(request: NextRequest) {
  if (ADMIN_PATH.test(request.nextUrl.pathname)) {
    const denied = checkAdminAuth(request);
    if (denied) return denied;
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
