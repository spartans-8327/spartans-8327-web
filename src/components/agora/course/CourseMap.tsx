"use client";

import { useTranslations } from "next-intl";
import { COURSES, type CourseId } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";

type Props = {
  courseId: CourseId;
  /** Prefijo de clase para el tema visual (p. ej. "ar" → ar-mapa). */
  tema: string;
  titulo: string;
  onSelect: (levelId: string) => void;
  onBack: () => void;
  /** Nombre corto de cada nivel (ya traducido). */
  nombre: (levelId: string) => string;
};

// Mapa de niveles genérico: camino en zigzag con un nodo por nivel. Cada
// curso lo viste con su propio color. Los niveles se desbloquean en orden
// (progress.unlockedIndex); los niveles bonus se marcan aparte.
export default function CourseMap({ courseId, tema, titulo, onSelect, onBack, nombre }: Props) {
  const t = useTranslations("agora.mapa");
  const { progress, isLevelUnlocked, getCourseCompletedCount } = useAgoraProgress();
  const levels = COURSES[courseId].levels;
  const done = getCourseCompletedCount(courseId);
  const requiredCount = levels.filter((l) => l.required !== false).length;

  return (
    <div className={`agora__pantalla ${tema}-mapa`}>
      <header className={`${tema}-mapa__cabeza`}>
        <button type="button" className={`${tema}-mapa__volver`} onClick={onBack} aria-label={t("volver")}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div>
          <h1>{titulo}</h1>
          <p>{t("avance", { hechos: done, total: requiredCount })}</p>
        </div>
      </header>
      <ol className={`${tema}-mapa__camino`}>
        {levels.map((l, i) => {
          const res = progress.courses[courseId].levels[l.id];
          const unlocked = isLevelUnlocked(courseId, i);
          return (
            <li key={l.id} className={`${tema}-mapa__nodo ${i % 2 ? `${tema}-mapa__nodo--der` : ""}`}>
              <button
                type="button"
                disabled={!unlocked}
                className={`${tema}-nodo ${res ? `${tema}-nodo--hecho` : ""} ${unlocked && !res ? `${tema}-nodo--actual` : ""}`}
                onClick={() => onSelect(l.id)}
                aria-label={`${nombre(l.id)}${unlocked ? "" : ` · ${t("bloqueado")}`}`}
              >
                <span className={`${tema}-nodo__num`}>{unlocked ? (l.required === false ? "★" : i) : "🔒"}</span>
                <span className={`${tema}-nodo__info`}>
                  <strong>{nombre(l.id)}</strong>
                  <small>
                    {l.required === false ? `${t("bonus")} · ` : ""}
                    {t("minutos", { n: l.minutes })}
                  </small>
                  <span className={`${tema}-nodo__estrellas`} aria-label={t("estrellas", { n: res?.stars ?? 0 })}>
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={res && n <= res.stars ? "on" : ""}>
                        ★
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
