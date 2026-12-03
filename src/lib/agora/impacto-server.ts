// Lógica de servidor del contador de impacto de Ágora: compartida entre la
// ruta API (src/app/api/agora/impacto/route.ts) y el panel privado
// (/agora/admin, src/app/[locale]/agora/admin/page.tsx). NUNCA se importa
// desde un componente de cliente.
//
// Apagado por defecto: sin AGORA_IMPACT_ENABLED=true + las credenciales de
// Redis + AGORA_IMPACT_SALT, getRedisConfig() regresa null y todo lo demás
// se queda sin hacer nada (ver docs/agora-bitacora.md, Fase 5).

import { createHash } from "node:crypto";

export const CURSOS = ["talos", "caso", "arbolito"] as const;
export type Curso = (typeof CURSOS)[number];

const FOLIO_PREFIX: Record<Curso, string> = { talos: "TAL", caso: "EXP", arbolito: "ARB" };
const FOLIO_RE = /^AG-(TAL|EXP|ARB)-\d{6}$/;

/** Folio con el formato AG-TAL-000000 / AG-EXP-000000 / AG-ARB-000000, y con el prefijo del curso que dice tener. */
export function isValidFolio(folio: string, curso: Curso): boolean {
  const match = FOLIO_RE.exec(folio);
  return !!match && match[1] === FOLIO_PREFIX[curso];
}

export type RedisConfig = { url: string; token: string; salt: string };

/**
 * Acepta las credenciales con los nombres propios del proyecto
 * (AGORA_IMPACT_REDIS_URL/TOKEN) o con los nombres estándar que Vercel/Upstash
 * ya ponen solos al conectar una base (UPSTASH_REDIS_REST_URL/TOKEN o
 * KV_REST_API_URL/TOKEN), para no obligar a renombrar nada en Vercel.
 */
export function getRedisConfig(): RedisConfig | null {
  if (process.env.AGORA_IMPACT_ENABLED !== "true") return null;
  const url = process.env.AGORA_IMPACT_REDIS_URL || process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.AGORA_IMPACT_REDIS_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const salt = process.env.AGORA_IMPACT_SALT;
  if (!url || !token || !salt) return null;
  return { url: url.replace(/\/$/, ""), token, salt };
}

const completadosKey = (c: Curso) => `agora:completados:${c}`;
const folioSetKey = (c: Curso) => `agora:folios:${c}`;

async function redisCall(cfg: RedisConfig, path: string): Promise<unknown> {
  const res = await fetch(`${cfg.url}/${path}`, { method: "POST", headers: { Authorization: `Bearer ${cfg.token}` } });
  if (!res.ok) throw new Error(`Redis respondió ${res.status}`);
  return res.json();
}

/** Suma 1 a los cursos terminados. Regresa false si Redis falló (quien llama responde 502). */
export async function incrementCompletado(cfg: RedisConfig, curso: Curso): Promise<boolean> {
  try {
    const data = (await redisCall(cfg, `incr/${completadosKey(curso)}`)) as { result?: number };
    return typeof data.result === "number";
  } catch {
    return false;
  }
}

/** Agrega el folio al set de certificados emitidos de ese curso (SADD: folios repetidos no cuentan dos veces). */
export async function addFolio(cfg: RedisConfig, curso: Curso, folio: string): Promise<boolean> {
  try {
    await redisCall(cfg, `sadd/${folioSetKey(curso)}/${encodeURIComponent(folio)}`);
    return true;
  } catch {
    return false;
  }
}

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_SECONDS = 3600;

function hashIp(cfg: RedisConfig, ip: string): string {
  return createHash("sha256").update(`${cfg.salt}:${ip}`).digest("hex");
}

export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || null;
}

/**
 * true si la petición puede seguir; false si esa IP ya superó el máximo por
 * hora. Solo se guarda el hash (con sal) de la IP, nunca la IP en sí, y la
 * llave expira sola en Redis — no queda nada permanente.
 */
export async function checkRateLimit(cfg: RedisConfig, ip: string | null): Promise<boolean> {
  if (!ip) return true; // sin IP no se puede limitar por IP; no bloquear por eso
  const key = `agora:ratelimit:${hashIp(cfg, ip)}`;
  try {
    const data = (await redisCall(cfg, `incr/${key}`)) as { result?: number };
    const count = data.result ?? 0;
    if (count === 1) {
      void redisCall(cfg, `expire/${key}/${RATE_LIMIT_WINDOW_SECONDS}`).catch(() => undefined);
    }
    return count <= RATE_LIMIT_MAX;
  } catch {
    return true; // si Redis falla aquí, no bloquear: la operación real de abajo fallará igual
  }
}

export type ImpactoStats = {
  enabled: boolean;
  completados: Record<Curso, number>;
  certificados: Record<Curso, number>;
};

const ZEROS: Record<Curso, number> = { talos: 0, caso: 0, arbolito: 0 };

/** Números completos (terminados + certificados) para el panel admin. GET de la API solo expone "completados". */
export async function getImpactoStats(): Promise<ImpactoStats> {
  const cfg = getRedisConfig();
  if (!cfg) return { enabled: false, completados: ZEROS, certificados: ZEROS };
  try {
    const [completadosData, ...scardData] = await Promise.all([
      redisCall(cfg, `mget/${CURSOS.map(completadosKey).join("/")}`) as Promise<{ result?: (string | null)[] }>,
      ...CURSOS.map((c) => redisCall(cfg, `scard/${folioSetKey(c)}`) as Promise<{ result?: number }>),
    ]);
    const completados = Object.fromEntries(
      CURSOS.map((c, i) => [c, Number(completadosData.result?.[i] ?? 0)])
    ) as Record<Curso, number>;
    const certificados = Object.fromEntries(
      CURSOS.map((c, i) => [c, Number(scardData[i]?.result ?? 0)])
    ) as Record<Curso, number>;
    return { enabled: true, completados, certificados };
  } catch {
    return { enabled: false, completados: ZEROS, certificados: ZEROS };
  }
}
