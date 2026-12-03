// Catálogo de los 3 cursos de Ágora: niveles, minutos y XP máxima por nivel.
// Es contenido estructurado (como src/content/site-data.ts para el resto del
// sitio), no texto — los nombres que ve la gente viven en
// src/messages/{es,en}.json bajo "agora.cursos.<curso>.niveles.<nivelId>".
//
// Fuente de los minutos y el orden de niveles: docs/agora-kit/cursos.md (es
// la fuente de verdad del contenido). La XP de cada nivel es una decisión de
// implementación (no está en el kit): ~4 XP por minuto de nivel, para que los
// 3 cursos queden comparables en XP total aunque duren distinto.

export type CourseId = "talos" | "caso" | "arbolito";

export const COURSE_IDS: CourseId[] = ["talos", "caso", "arbolito"];

export type LevelDef = {
  id: string;
  minutes: number;
  /** XP máxima posible en este nivel: 3 estrellas, 0 pistas usadas. */
  baseXp: number;
  /** false = nivel bonus: no cuenta para desbloquear la insignia del curso. */
  required?: boolean;
};

export type CourseDef = {
  id: CourseId;
  /** Nombre de la insignia que se gana al completar todos los niveles obligatorios. */
  badgeId: string;
  /**
   * false mientras el curso todavía no está construido (fases 2-4). La
   * pantalla "Elegir curso" usa esta bandera para mostrar "Próximamente" en
   * vez del botón de jugar — cuando la fase de ese curso esté lista, el
   * único cambio que hace falta aquí es volverla true.
   */
  available: boolean;
  levels: LevelDef[];
};

export const COURSES: Record<CourseId, CourseDef> = {
  talos: {
    id: "talos",
    badgeId: "forjador-de-talos",
    available: false,
    levels: [
      { id: "prologo", minutes: 5, baseXp: 20 },
      { id: "ojo", minutes: 7, baseXp: 28 },
      { id: "latido", minutes: 8, baseXp: 32 },
      { id: "senales", minutes: 10, baseXp: 40 },
      { id: "tacto", minutes: 10, baseXp: 40 },
      { id: "voz", minutes: 10, baseXp: 40 },
      { id: "vista", minutes: 10, baseXp: 40 },
      { id: "jefe", minutes: 12, baseXp: 48 },
      { id: "cierre", minutes: 3, baseXp: 12 },
    ],
  },
  caso: {
    id: "caso",
    badgeId: "detective-de-datos",
    available: false,
    levels: [
      { id: "caso0", minutes: 8, baseXp: 32 },
      { id: "reporte", minutes: 8, baseXp: 32 },
      { id: "testigos", minutes: 10, baseXp: 40 },
      { id: "gafetes", minutes: 10, baseXp: 40 },
      { id: "patron", minutes: 12, baseXp: 48 },
      { id: "cruzar-pistas", minutes: 15, baseXp: 60 },
      { id: "acusacion", minutes: 5, baseXp: 20 },
      { id: "bonus", minutes: 7, baseXp: 28, required: false },
    ],
  },
  arbolito: {
    id: "arbolito",
    badgeId: "entrenador-de-ia",
    available: false,
    levels: [
      { id: "prologo", minutes: 5, baseXp: 20 },
      { id: "primeras-clases", minutes: 8, baseXp: 32 },
      { id: "ensename-a-ver", minutes: 10, baseXp: 40 },
      { id: "mas-luces", minutes: 12, baseXp: 48 },
      { id: "modelo-se-equivoca", minutes: 12, baseXp: 48 },
      { id: "sin-falsas-alarmas", minutes: 8, baseXp: 32 },
      { id: "jefe", minutes: 10, baseXp: 40 },
      { id: "cierre", minutes: 5, baseXp: 20 },
      { id: "bonus", minutes: 15, baseXp: 60, required: false },
    ],
  },
};

/** Insignia bonus por terminar los 3 cursos — no pertenece a ningún curso. */
export const LEYENDA_DEL_AGORA_BADGE_ID = "leyenda-del-agora";

export function getRequiredLevels(courseId: CourseId): LevelDef[] {
  return COURSES[courseId].levels.filter((l) => l.required !== false);
}

/** XP máxima del curso (niveles obligatorios, 3 estrellas, 0 pistas). */
export function getCourseMaxXp(courseId: CourseId): number {
  return getRequiredLevels(courseId).reduce((sum, l) => sum + l.baseXp, 0);
}

/** Minutos totales del curso (solo niveles obligatorios) — para el certificado. */
export function getCourseMinutes(courseId: CourseId): number {
  return getRequiredLevels(courseId).reduce((sum, l) => sum + l.minutes, 0);
}

/** Estrellas máximas posibles del curso (niveles obligatorios × 3). */
export function getCourseMaxStars(courseId: CourseId): number {
  return getRequiredLevels(courseId).length * 3;
}

export type Rank = "aprendiz" | "agente" | "leyenda";

/** Rango dentro de UN curso, según el % de su propia XP máxima alcanzado. */
export function getCourseRank(courseId: CourseId, xpEarned: number): Rank {
  const max = getCourseMaxXp(courseId);
  if (max <= 0) return "aprendiz";
  const ratio = xpEarned / max;
  if (ratio >= 0.8) return "leyenda";
  if (ratio >= 0.4) return "agente";
  return "aprendiz";
}

/** Cuánta XP le falta a este curso para llegar al siguiente rango (0 si ya es Leyenda). */
export function getCourseXpToNextRank(courseId: CourseId, xpEarned: number): number {
  const max = getCourseMaxXp(courseId);
  const rank = getCourseRank(courseId, xpEarned);
  if (rank === "leyenda") return 0;
  const nextThreshold = rank === "aprendiz" ? max * 0.4 : max * 0.8;
  return Math.max(0, Math.ceil(nextThreshold - xpEarned));
}

export type CourseRankProgress = {
  rank: Rank;
  /** 0 a 100: qué tan avanzado está DENTRO del tramo del rango actual (no de la XP total del curso). */
  progressPct: number;
};

/**
 * Todo lo que hace falta para dibujar la barra de rango de un curso
 * (VictoryScreen y la pantalla de Progreso comparten esta cuenta, para que
 * no se desincronicen si algún día cambian los cortes de 40%/80%).
 */
export function getCourseRankProgress(courseId: CourseId, xpEarned: number): CourseRankProgress {
  const max = getCourseMaxXp(courseId);
  const rank = getCourseRank(courseId, xpEarned);
  if (rank === "leyenda") return { rank, progressPct: 100 };
  const rangeStart = rank === "agente" ? max * 0.4 : 0;
  const rangeEnd = rank === "aprendiz" ? max * 0.4 : max * 0.8;
  const progressPct = Math.max(0, Math.min(100, Math.round(((xpEarned - rangeStart) / (rangeEnd - rangeStart)) * 100)));
  return { rank, progressPct };
}

/** Costo en XP de pedir una pista (docs/agora-kit/cursos.md). */
export const HINT_XP_COST = 10;

/**
 * XP neta de un intento de nivel: proporcional a las estrellas (1★=50%,
 * 2★=75%, 3★=100% de la XP base del nivel), menos 10 XP por cada pista usada.
 * Nunca negativa.
 */
export function computeLevelXp(baseXp: number, stars: 1 | 2 | 3, hintsUsed: number): number {
  const starRatio = stars === 3 ? 1 : stars === 2 ? 0.75 : 0.5;
  const raw = Math.round(baseXp * starRatio) - hintsUsed * HINT_XP_COST;
  return Math.max(0, raw);
}
