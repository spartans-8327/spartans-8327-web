import type { CourseId } from "./catalog";

// Aviso anónimo de «alguien terminó este curso». Está APAGADO salvo que el
// sitio se construya con NEXT_PUBLIC_AGORA_IMPACT=true (y el servidor tenga
// sus claves; ver src/app/api/agora/impacto/route.ts). Envía únicamente el id
// del curso, una sola vez por navegador y por curso.
const FLAG = process.env.NEXT_PUBLIC_AGORA_IMPACT === "true";

export function reportCourseCompleted(courseId: CourseId) {
  if (!FLAG || typeof window === "undefined") return;
  const key = `agora.impacto.${courseId}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    void fetch("/api/agora/impacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ curso: courseId }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* sin almacenamiento: no se cuenta */
  }
}

// Aviso anónimo de «se emitió un certificado» — solo manda el curso y el
// folio, nunca el nombre. Quien llama (certificado/[curso]/page.tsx) es
// responsable de invocar esto una sola vez por folio (ver
// certificates-storage.ts, campo `enviado`).
export function reportCertificateIssued(courseId: CourseId, folio: string) {
  if (!FLAG || typeof window === "undefined") return;
  void fetch("/api/agora/impacto", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tipo: "certificado", curso: courseId, folio }),
    keepalive: true,
  }).catch(() => undefined);
}
