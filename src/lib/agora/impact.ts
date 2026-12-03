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
