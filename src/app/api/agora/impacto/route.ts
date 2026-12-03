import { NextResponse } from "next/server";

// Contador de impacto anónimo de Ágora: SOLO cuenta cuántas personas terminan
// cada curso. No recibe ni guarda nombre, correo, IP, progreso ni nada más
// que el id del curso. Está APAGADO mientras no existan estas variables de
// entorno (ver docs/agora-bitacora.md, «Fase 5»):
//
//   AGORA_IMPACT_ENABLED=true
//   AGORA_IMPACT_REDIS_URL=...    (URL REST de una base Upstash Redis / Vercel KV)
//   AGORA_IMPACT_REDIS_TOKEN=...  (token REST de esa base)
//   NEXT_PUBLIC_AGORA_IMPACT=true (para que el navegador envíe el aviso)
//
// Sin ellas, POST responde 204 sin hacer nada y GET responde {enabled:false}.

const CURSOS = ["talos", "caso", "arbolito"] as const;
type Curso = (typeof CURSOS)[number];

function config() {
  const url = process.env.AGORA_IMPACT_REDIS_URL;
  const token = process.env.AGORA_IMPACT_REDIS_TOKEN;
  if (process.env.AGORA_IMPACT_ENABLED !== "true" || !url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

const clave = (c: Curso) => `agora:completados:${c}`;

export async function POST(request: Request) {
  const cfg = config();
  if (!cfg) return new NextResponse(null, { status: 204 });

  // Solo desde nuestro propio sitio (evita que otras páginas inflen el contador).
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ ok: false }, { status: 403 });

  let curso: unknown;
  try {
    curso = (await request.json()).curso;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!CURSOS.includes(curso as Curso)) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    const res = await fetch(`${cfg.url}/incr/${clave(curso as Curso)}`, { method: "POST", headers: { Authorization: `Bearer ${cfg.token}` } });
    return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}

export async function GET() {
  const cfg = config();
  if (!cfg) return NextResponse.json({ enabled: false });
  try {
    const res = await fetch(`${cfg.url}/mget/${CURSOS.map(clave).join("/")}`, { headers: { Authorization: `Bearer ${cfg.token}` }, next: { revalidate: 300 } });
    const { result } = (await res.json()) as { result: (string | null)[] };
    const counts = Object.fromEntries(CURSOS.map((c, i) => [c, Number(result?.[i] ?? 0)]));
    return NextResponse.json({ enabled: true, completados: counts });
  } catch {
    return NextResponse.json({ enabled: false });
  }
}
