"use client";

import { useTranslations } from "next-intl";
import { getCourseRankProgress, getCourseXpToNextRank, type CourseId } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";

export type VictoryScreenProps = {
  courseId: CourseId;
  /** Texto ya armado, p. ej. "Nivel 2 · El latido de Talos" — cada curso sabe cómo nombrar sus niveles. */
  levelLabel: string;
  stars: 1 | 2 | 3;
  xpEarned: number;
  elapsedSeconds: number;
  hintsUsed: number;
  /** Intentos fallidos que bajaron las estrellas (p. ej. acusaciones equivocadas); omitir si no aplica o es 0. */
  failedAttempts?: number;
  /** Nombre de la insignia si este resultado la desbloqueó justo ahora; si no, omitir. */
  newBadgeLabel?: string;
  /** Si no hay siguiente nivel (este era el último del curso), omitir — el botón no se muestra. */
  onNextLevel?: () => void;
  /** Texto del botón de arriba si no es "Siguiente nivel" (p. ej. "Ver mi certificado" en el último nivel). */
  nextLabel?: string;
  /** Botón adicional opcional entre el principal y "Repetir" (p. ej. "Ir al bonus" en Expediente 8327). */
  extraLabel?: string;
  onExtra?: () => void;
  onRetry: () => void;
};

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Pantalla de victoria compartida por los 3 cursos (diseño Victoria del kit).
// Es puramente presentacional: quien la usa ya llamó a recordLevelResult y
// decide a dónde llevan "Siguiente nivel" / "Repetir" — aquí solo se
// calculan tiempo formateado y el rango/barra a partir del progreso real.
export default function VictoryScreen({
  courseId,
  levelLabel,
  stars,
  xpEarned,
  elapsedSeconds,
  hintsUsed,
  failedAttempts,
  newBadgeLabel,
  onNextLevel,
  nextLabel,
  extraLabel,
  onExtra,
  onRetry,
}: VictoryScreenProps) {
  const t = useTranslations("agora.victoria");
  const tRango = useTranslations("agora.rangos");
  const { getCourseXp } = useAgoraProgress();

  const courseXp = getCourseXp(courseId);
  const { rank, progressPct: rankProgressPct } = getCourseRankProgress(courseId, courseXp);
  const xpToNext = getCourseXpToNextRank(courseId, courseXp);
  const nextRankLabel = rank === "aprendiz" ? tRango("agente") : tRango("leyenda");

  return (
    <div className="agora__pantalla agora-victoria">
      <div className="agora-victoria__forma agora-victoria__forma--1" />
      <div className="agora-victoria__forma agora-victoria__forma--2" />
      <div className="agora-victoria__forma agora-victoria__forma--3" />
      <CascoDecorativo />

      <div className="agora-victoria__contenido">
        <div className="agora-victoria__titulo">
          <span>{t("titulo1")}</span>
          <span className="agora-victoria__titulo-2">{t("titulo2")}</span>
        </div>

        <p className="agora-victoria__nivel-tag">{levelLabel}</p>

        <div className="agora-victoria__cuerpo">
          <div className="agora-victoria__estrellas" role="img" aria-label={`${stars} / 3 estrellas`}>
            {[1, 2, 3].map((n) => (
              <svg key={n} viewBox="0 0 24 24" className={n <= stars ? "" : "agora-victoria__estrella--vacia"} aria-hidden="true">
                <path
                  d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.1 6.1 20.2l1.2-6.5L2.5 9.1l6.6-.9z"
                  fill={n <= stars ? "#ffd23f" : "#111"}
                  stroke={n <= stars ? "#111" : "#fff"}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
            ))}
          </div>

          <div className="agora-victoria__botin">
            <p className="agora-victoria__botin-titulo">Botín</p>
            <div className="agora-victoria__botin-fila">
              <span className="agora-victoria__botin-valor agora-victoria__botin-valor--xp">+{xpEarned}</span>
              <span>{t("xpGanada")}</span>
            </div>
            <div className="agora-victoria__botin-fila">
              <span className="agora-victoria__botin-valor">{formatTime(elapsedSeconds)}</span>
              <span>{t("tiempo")}</span>
            </div>
            <div className="agora-victoria__botin-fila">
              <span className="agora-victoria__botin-valor">{hintsUsed}</span>
              <span>{t("pistasUsadas", { n: hintsUsed })}</span>
            </div>
            {!!failedAttempts && (
              <div className="agora-victoria__botin-fila">
                <span className="agora-victoria__botin-valor">{failedAttempts}</span>
                <span>{t("intentosFallidos", { n: failedAttempts })}</span>
              </div>
            )}
            {newBadgeLabel && (
              <div className="agora-victoria__botin-fila agora-victoria__botin-fila--insignia">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="9" r="6.5" fill="#e23b26" stroke="#111" strokeWidth="1.6" />
                  <path d="M8.5 14.5 7 22l5-3 5 3-1.5-7.5" fill="#111" />
                </svg>
                <span>{t("insigniaNueva", { nombre: newBadgeLabel })}</span>
              </div>
            )}
          </div>
        </div>

        <div className="agora-victoria__rango">
          <div className="agora-victoria__rango-fila">
            <span>{t("rango")}</span>
            <strong>{tRango(rank)}</strong>
          </div>
          <div className="agora-victoria__rango-barra">
            <div className="agora-victoria__rango-relleno" style={{ width: `${rankProgressPct}%` }} />
          </div>
          <span>{rank === "leyenda" ? t("yaLeyenda") : t("xpParaSiguiente", { xp: xpToNext, rango: nextRankLabel })}</span>
        </div>

        <div className="agora-victoria__botones">
          {onNextLevel && (
            <button type="button" className="agora-victoria__boton agora-victoria__boton--principal" onClick={onNextLevel}>
              {nextLabel ?? t("siguienteNivel")}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 4l12 8-12 8z" fill="currentColor" />
              </svg>
            </button>
          )}
          {onExtra && extraLabel && (
            <button type="button" className="agora-victoria__boton agora-victoria__boton--secundario" onClick={onExtra}>
              {extraLabel}
            </button>
          )}
          {stars < 3 && (
            <button type="button" className="agora-victoria__boton agora-victoria__boton--secundario" onClick={onRetry}>
              {t("repetir")}
              <span>{t("repetirAyuda")}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CascoDecorativo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 440" className="agora-victoria__casco">
      <path d="M60 128 Q200 -40 340 128 L318 140 Q200 18 82 140 Z" fill="#fff" stroke="#111" strokeWidth="8" />
      <path d="M120 70 Q200 30 280 70" stroke="#111" strokeWidth="6" fill="none" />
      <path
        d="M80 160 Q80 66 200 66 Q320 66 320 160 L320 300 Q320 362 278 410 L226 410 L200 300 L174 410 L122 410 Q80 362 80 300 Z"
        fill="#111"
        stroke="#fff"
        strokeWidth="6"
      />
      <path d="M108 204 Q150 178 190 206 L190 230 Q150 216 108 230 Z" fill="var(--ag-rojo)" />
      <path d="M292 204 Q250 178 210 206 L210 230 Q250 216 292 230 Z" fill="var(--ag-rojo)" />
      <path d="M110 150 Q120 100 170 88" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
    </svg>
  );
}
