// Lectura/escritura de localStorage para el progreso de Ágora. Funciones
// puras (sin React) para que progress-context.tsx y cualquier prueba puedan
// usarlas directo. El progreso de cada curso es independiente entre sí; solo
// la XP total (derivada, se calcula sumando) y la insignia "Leyenda del
// Ágora" combinan los 3.

import { COURSE_IDS, COURSES, computeLevelXp, getRequiredLevels, type CourseId } from "./catalog";

export type LevelResult = {
  /** 1 a 3 — nunca se guarda un nivel con 0 estrellas: eso significa "no completado". */
  stars: 1 | 2 | 3;
  /** XP neta de la MEJOR partida (ver recordLevelResult): no se acumula entre intentos. */
  xp: number;
  /** Pistas usadas en la partida que dejó el resultado guardado (solo para mostrar). */
  hintsUsed: number;
  /** ISO 8601 — primera vez que se completó este nivel. */
  completedAt: string;
};

export type CourseProgress = {
  /** Índice (0-based) del nivel más lejano ya desbloqueado en este curso. */
  unlockedIndex: number;
  levels: Record<string, LevelResult>;
};

export type AgoraBadges = {
  talos: boolean;
  caso: boolean;
  arbolito: boolean;
  leyenda: boolean;
};

export type AgoraProgress = {
  version: number;
  courses: Record<CourseId, CourseProgress>;
  badges: AgoraBadges;
};

const STORAGE_KEY = "agora.progress";

// Subir este número solo cuando la FORMA de AgoraProgress cambie de manera
// incompatible. migrate() de abajo es donde se traduce una versión vieja a la
// actual — mientras no haya una migración para una versión dada, el progreso
// guardado con esa versión se descarta y se empieza de cero, en vez de
// romper la app con datos que ya no tienen la forma esperada.
export const AGORA_PROGRESS_VERSION = 1;

export function createEmptyCourseProgress(): CourseProgress {
  return { unlockedIndex: 0, levels: {} };
}

export function createDefaultProgress(): AgoraProgress {
  return {
    version: AGORA_PROGRESS_VERSION,
    courses: {
      talos: createEmptyCourseProgress(),
      caso: createEmptyCourseProgress(),
      arbolito: createEmptyCourseProgress(),
    },
    badges: { talos: false, caso: false, arbolito: false, leyenda: false },
  };
}

// Cadena de migraciones: migrations[v] convierte datos de la versión v a la
// v+1. Hoy está vacía (solo existe la v1) — queda lista para cuando haga
// falta un cambio de forma más adelante.
const migrations: Record<number, (data: unknown) => unknown> = {};

function migrate(data: { version: number } & Record<string, unknown>): AgoraProgress | null {
  let current: unknown = data;
  let version = data.version;
  while (version < AGORA_PROGRESS_VERSION) {
    const step = migrations[version];
    if (!step) return null; // no hay camino de migración conocido: no confiar en los datos
    current = step(current);
    version += 1;
  }
  return isValidProgressShape(current) ? (current as AgoraProgress) : null;
}

// Validación superficial — no es un schema completo, solo lo suficiente para
// no reventar si localStorage trae basura (editado a mano, otra versión de
// la app en otra pestaña, cuota corrupta, etc.).
function isValidProgressShape(data: unknown): data is AgoraProgress {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  if (typeof d.version !== "number") return false;
  if (!d.courses || typeof d.courses !== "object") return false;
  if (!d.badges || typeof d.badges !== "object") return false;
  return COURSE_IDS.every((id) => {
    const course = (d.courses as Record<string, unknown>)[id];
    return (
      !!course &&
      typeof course === "object" &&
      typeof (course as { unlockedIndex?: unknown }).unlockedIndex === "number" &&
      typeof (course as { levels?: unknown }).levels === "object"
    );
  });
}

/** Lee el progreso guardado. Nunca lanza: si algo falla, regresa progreso vacío. */
export function loadProgress(): AgoraProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as { version?: number };
    if (typeof parsed.version !== "number") return createDefaultProgress();
    if (parsed.version === AGORA_PROGRESS_VERSION) {
      return isValidProgressShape(parsed) ? parsed : createDefaultProgress();
    }
    const migrated = migrate(parsed as { version: number } & Record<string, unknown>);
    return migrated ?? createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: AgoraProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // localStorage lleno o no disponible (modo privado): el progreso de esta
    // sesión sigue funcionando en memoria, solo no se guarda para la próxima.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nada que limpiar si no está disponible
  }
}

/** XP total de un curso: suma de la XP guardada en cada uno de sus niveles. */
export function getCourseXp(progress: AgoraProgress, courseId: CourseId): number {
  const levels = progress.courses[courseId].levels;
  return Object.values(levels).reduce((sum, l) => sum + l.xp, 0);
}

/** XP total de Ágora: se suma entre los 3 cursos, pero no desbloquea nada. */
export function getTotalXp(progress: AgoraProgress): number {
  return COURSE_IDS.reduce((sum, id) => sum + getCourseXp(progress, id), 0);
}

/** Estrellas totales ganadas, sumando los 3 cursos. */
export function getTotalStars(progress: AgoraProgress): number {
  return COURSE_IDS.reduce((sum, id) => {
    const levels = Object.values(progress.courses[id].levels);
    return sum + levels.reduce((s, l) => s + l.stars, 0);
  }, 0);
}

/**
 * "Nivel" global puramente cosmético (no es un rango ni desbloquea nada,
 * a diferencia del rango por curso): sube cada 100 XP acumulada entre los
 * 3 cursos.
 */
export function getGlobalLevel(progress: AgoraProgress): number {
  return Math.floor(getTotalXp(progress) / 100) + 1;
}

/** Cuántos niveles obligatorios de un curso ya se completaron (stars >= 1). */
export function getCourseCompletedCount(progress: AgoraProgress, courseId: CourseId): number {
  const required = getRequiredLevels(courseId);
  const levels = progress.courses[courseId].levels;
  return required.filter((l) => !!levels[l.id]).length;
}

export function isCourseComplete(progress: AgoraProgress, courseId: CourseId): boolean {
  const required = getRequiredLevels(courseId);
  const levels = progress.courses[courseId].levels;
  return required.every((l) => !!levels[l.id]);
}

export function isLevelUnlocked(progress: AgoraProgress, courseId: CourseId, levelIndex: number): boolean {
  return levelIndex <= progress.courses[courseId].unlockedIndex;
}

/**
 * Guarda el resultado de un nivel y recalcula insignias. La XP se calcula
 * aquí mismo (computeLevelXp, a partir de la XP base del catálogo) para que
 * siempre salga de la misma fórmula — quien llama solo reporta estrellas y
 * pistas usadas, nunca una XP ya calculada.
 *
 * Solo mejora el registro existente (nunca se guarda un resultado con menos
 * estrellas que el ya guardado) — así repetir un nivel para subir de
 * estrellas funciona, pero repetirlo no sirve para farmear XP de más.
 *
 * Regresa el progreso actualizado; quien llama decide cuándo persistirlo
 * (ver progress-context.tsx).
 */
export function recordLevelResult(
  progress: AgoraProgress,
  courseId: CourseId,
  levelId: string,
  result: { stars: 1 | 2 | 3; hintsUsed: number }
): AgoraProgress {
  const courseDef = COURSES[courseId];
  const levelIndex = courseDef.levels.findIndex((l) => l.id === levelId);
  if (levelIndex === -1) return progress; // id de nivel desconocido: no hacer nada

  const course = progress.courses[courseId];
  const previous = course.levels[levelId];
  const isNewBest = !previous || result.stars > previous.stars;
  const xp = computeLevelXp(courseDef.levels[levelIndex].baseXp, result.stars, result.hintsUsed);

  const updatedLevel: LevelResult = isNewBest
    ? { stars: result.stars, xp, hintsUsed: result.hintsUsed, completedAt: new Date().toISOString() }
    : previous;

  const updatedCourse: CourseProgress = {
    unlockedIndex: Math.max(course.unlockedIndex, Math.min(levelIndex + 1, courseDef.levels.length - 1)),
    levels: { ...course.levels, [levelId]: updatedLevel },
  };

  const updatedProgress: AgoraProgress = {
    ...progress,
    courses: { ...progress.courses, [courseId]: updatedCourse },
  };

  const badgeDone = isCourseComplete(updatedProgress, courseId);
  const badges: AgoraBadges = { ...updatedProgress.badges, [courseId]: badgeDone };
  badges.leyenda = badges.talos && badges.caso && badges.arbolito;

  return { ...updatedProgress, badges };
}
