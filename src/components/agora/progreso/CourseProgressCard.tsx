import { useTranslations } from "next-intl";
import { COURSES, getCourseRankProgress, type CourseId } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";

const COURSE_ACCENT_VAR: Record<CourseId, string> = {
  talos: "var(--ag-talos)",
  caso: "var(--ag-caso)",
  arbolito: "var(--ag-arbolito)",
};

export default function CourseProgressCard({ courseId }: { courseId: CourseId }) {
  const t = useTranslations("agora.cursos");
  const tProgreso = useTranslations("agora.progreso");
  const tRango = useTranslations("agora.rangos");
  const { progress, getCourseXp } = useAgoraProgress();

  const xp = getCourseXp(courseId);
  const { rank, progressPct } = getCourseRankProgress(courseId, xp);
  const courseDef = COURSES[courseId];
  const courseProgress = progress.courses[courseId];

  return (
    <article className="agora-progreso-curso" style={{ ["--acento" as string]: COURSE_ACCENT_VAR[courseId] }}>
      <h3>{t(`${courseId}.nombre`)}</h3>

      <div className="agora-progreso-curso__rango">
        <div className="agora-progreso-curso__rango-fila">
          <strong>{tRango(rank)}</strong>
          <span>{xp} XP</span>
        </div>
        <div className="agora-progreso-curso__barra">
          <div className="agora-progreso-curso__barra-relleno" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="agora-progreso-curso__niveles">
        {courseDef.levels.map((level, index) => {
          const result = courseProgress.levels[level.id];
          const locked = index > courseProgress.unlockedIndex;
          const nombreNivel = t(`${courseId}.niveles.${level.id}`);
          return (
            <div
              key={level.id}
              className={`agora-progreso-nivel${locked ? " agora-progreso-nivel--bloqueado" : ""}${
                level.required === false ? " agora-progreso-nivel--bonus" : ""
              }`}
              title={locked ? tProgreso("nivelBloqueado") : nombreNivel}
            >
              {locked ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              ) : (
                <div className="agora-progreso-nivel__estrellas">
                  {[1, 2, 3].map((n) => (
                    <svg key={n} viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
                        fill={result && n <= result.stars ? "#ffd23f" : "transparent"}
                        stroke={result && n <= result.stars ? "#a86b00" : "currentColor"}
                        strokeWidth="1.5"
                      />
                    </svg>
                  ))}
                </div>
              )}
              <span className="agora-progreso-nivel__nombre">{nombreNivel}</span>
            </div>
          );
        })}
      </div>
    </article>
  );
}
