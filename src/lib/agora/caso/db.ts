// Base de datos del caso en el navegador (sql.js = SQLite compilado a
// WebAssembly). Solo se carga dentro del curso «Expediente 8327»: el script
// y la base viven en /public/agora/caso y se piden la primera vez que hacen
// falta; el resto del sitio nunca los descarga.

import type { Database } from "sql.js";
import { esConsultaSegura } from "./comparar.mjs";

type InitSqlJs = (cfg: { locateFile: (f: string) => string }) => Promise<{ Database: new (data?: ArrayLike<number>) => Database }>;

const w = () => window as unknown as { initSqlJs?: InitSqlJs };

export type SqlResult = { columns: string[]; values: unknown[][] };
export type RunOutcome = ({ ok: true; ms: number } & SqlResult) | { ok: false; error: string };

let dbPromise: Promise<Database> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (w().initSqlJs) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("No se pudo cargar sql.js"));
    document.head.appendChild(s);
  });
}

/** Abre (una sola vez) la base de datos del evento. */
export function openEventDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      await loadScript("/agora/caso/sql-wasm.js");
      const SQL = await w().initSqlJs!({ locateFile: () => "/agora/caso/sql-wasm.wasm" });
      const res = await fetch("/agora/caso/evento.db");
      if (!res.ok) throw new Error("No se pudo cargar la base de datos");
      return new SQL.Database(new Uint8Array(await res.arrayBuffer()));
    })().catch((e) => {
      dbPromise = null; // permite reintentar
      throw e;
    });
  }
  return dbPromise;
}

function traducirError(msg: string): string {
  let m = /no such table: (\S+)/i.exec(msg);
  if (m) return `No existe la tabla «${m[1]}». Revisa el esquema (nombres sin acentos: camaras, accesos…).`;
  m = /no such column: (\S+)/i.exec(msg);
  if (m) return `No existe la columna «${m[1]}». Revisa el esquema para ver los nombres exactos.`;
  m = /ambiguous column name: (\S+)/i.exec(msg);
  if (m) return `La columna «${m[1]}» está en más de una tabla: escribe tabla.columna.`;
  m = /near "([^"]*)": syntax error/i.exec(msg);
  if (m) return `Hay un error de escritura cerca de «${m[1]}». Revisa comas, comillas y palabras clave.`;
  if (/incomplete input/i.test(msg)) return "La consulta está incompleta. ¿Falta algo al final?";
  if (/syntax error/i.test(msg)) return "Hay un error de escritura. Revisa comas, comillas y palabras clave.";
  return msg;
}

export function runQuery(db: Database, sql: string): RunOutcome {
  if (!sql.trim() || !sql.replace(/--[^\n]*/g, "").trim()) return { ok: false, error: "Escribe una consulta primero." };
  if (!esConsultaSegura(sql)) return { ok: false, error: "Solo puedes hacer consultas de lectura: una sola sentencia que empiece con SELECT." };
  const t0 = performance.now();
  try {
    const res = db.exec(sql)[0];
    return { ok: true, ms: Math.round(performance.now() - t0), columns: res?.columns ?? [], values: (res?.values as unknown[][]) ?? [] };
  } catch (e) {
    return { ok: false, error: traducirError((e as Error).message) };
  }
}

export type TableSchema = { name: string; columns: string[] };

export function readSchema(db: Database): TableSchema[] {
  const names = (db.exec("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")[0]?.values ?? []).map((r) => String(r[0]));
  return names.map((name) => ({
    name,
    columns: (db.exec(`PRAGMA table_info(${name})`)[0]?.values ?? []).map((r) => String(r[1])),
  }));
}
