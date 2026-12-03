import { NextResponse } from "next/server";
import {
  CURSOS,
  type Curso,
  addFolio,
  checkRateLimit,
  getClientIp,
  getImpactoStats,
  getRedisConfig,
  incrementCompletado,
  isValidFolio,
} from "@/lib/agora/impacto-server";

// Contador de impacto anónimo de Ágora. Cuenta (1) cuántas personas terminan
// cada curso y (2) cuántos certificados ÚNICOS se emiten por curso (un folio
// repetido no cuenta dos veces). No recibe ni guarda nombre, correo, IP ni
// progreso — ver src/lib/agora/impacto-server.ts. Apagado mientras no existan
// AGORA_IMPACT_ENABLED=true + credenciales de Redis + AGORA_IMPACT_SALT: sin
// ellas, POST responde 204 sin hacer nada y GET responde {enabled:false}.

function isCurso(value: unknown): value is Curso {
  return typeof value === "string" && (CURSOS as readonly string[]).includes(value);
}

export async function POST(request: Request) {
  const cfg = getRedisConfig();
  if (!cfg) return new NextResponse(null, { status: 204 });

  // Solo desde nuestro propio sitio: exige Origin y que coincida con el host.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return NextResponse.json({ ok: false }, { status: 403 });
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (originHost !== host) return NextResponse.json({ ok: false }, { status: 403 });

  const allowed = await checkRateLimit(cfg, getClientIp(request.headers));
  if (!allowed) return NextResponse.json({ ok: false }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false }, { status: 400 });
  const { tipo, curso, folio } = body as Record<string, unknown>;

  if (tipo === "certificado") {
    if (!isCurso(curso) || typeof folio !== "string" || !isValidFolio(folio, curso)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const ok = await addFolio(cfg, curso, folio);
    return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
  }

  if (tipo !== undefined) return NextResponse.json({ ok: false }, { status: 400 });
  if (!isCurso(curso)) return NextResponse.json({ ok: false }, { status: 400 });

  const ok = await incrementCompletado(cfg, curso);
  return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
}

export async function GET() {
  const stats = await getImpactoStats();
  if (!stats.enabled) return NextResponse.json({ enabled: false });
  return NextResponse.json({ enabled: true, completados: stats.completados });
}
