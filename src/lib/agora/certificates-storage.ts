// Candado de nombre de los certificados de Ágora. Vive en una clave de
// localStorage APARTE de "agora.progress" a propósito: así no cambia la
// forma de AgoraProgress (que exigiría una migración, ver progress-storage.ts)
// solo por esto. El candado de un curso solo es válido mientras su folio
// coincida con el folio actual de ese curso en el progreso — si alguien
// reinicia el progreso y vuelve a completar el curso, obtiene un folio nuevo
// y puede escribir su nombre otra vez (ver clearCertificates, llamado desde
// resetProgress en progress-context.tsx).

import type { CourseId } from "./catalog";

export type CertificateLock = {
  folio: string;
  nombre: string;
  /** true una vez que se avisó al contador de impacto (una sola vez por folio). */
  enviado: boolean;
};

type CertificatesStore = Partial<Record<CourseId, CertificateLock>>;

const STORAGE_KEY = "agora.certificados";

function isValidStore(data: unknown): data is CertificatesStore {
  if (!data || typeof data !== "object") return false;
  return Object.values(data as Record<string, unknown>).every((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const e = entry as Record<string, unknown>;
    return typeof e.folio === "string" && typeof e.nombre === "string" && typeof e.enviado === "boolean";
  });
}

function loadStore(): CertificatesStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return isValidStore(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveStore(store: CertificatesStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage lleno o no disponible: el candado de esta sesión sigue
    // funcionando en memoria, solo no se guarda para la próxima visita.
  }
}

/** Candado guardado para un curso, o null si no tiene nombre fijo todavía. */
export function getCertificateLock(courseId: CourseId): CertificateLock | null {
  return loadStore()[courseId] ?? null;
}

/**
 * Fija el nombre de un certificado. Si ya existe un candado con el MISMO
 * folio, lo regresa tal cual (no lo pisa). Quien llama es responsable de
 * confirmar con la persona antes de invocar esto (ver certificado/[curso]/page.tsx).
 */
export function lockCertificateName(courseId: CourseId, folio: string, nombre: string): CertificateLock {
  const store = loadStore();
  const existing = store[courseId];
  if (existing && existing.folio === folio) return existing;
  const lock: CertificateLock = { folio, nombre, enviado: false };
  saveStore({ ...store, [courseId]: lock });
  return lock;
}

/** Marca que ya se avisó al contador de impacto por este certificado (una sola vez). */
export function markCertificateSent(courseId: CourseId): void {
  const store = loadStore();
  const entry = store[courseId];
  if (!entry || entry.enviado) return;
  saveStore({ ...store, [courseId]: { ...entry, enviado: true } });
}

export function clearCertificates(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nada que limpiar si no está disponible
  }
}
