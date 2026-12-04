"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { COURSES, computeLevelXp, type CourseId } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { recordLevelResult as previewResult } from "@/lib/agora/progress-storage";
import { reportCourseCompleted } from "@/lib/agora/impact";
import VictoryScreen from "@/components/agora/VictoryScreen";

export type LevelOutcome = {
  stars: 1 | 2 | 3;
  hintsUsed: number;
  elapsedSeconds: number;
  /** Intentos fallidos que bajaron las estrellas (p. ej. acusaciones equivocadas); omitir si no aplica. */
  failedAttempts?: number;
};

type Props = {
  courseId: CourseId;
  levelId: string;
  levelLabel: string;
  outcome: LevelOutcome;
  /** undefined = no hay siguiente nivel */
  onNextLevel?: () => void;
  nextLabel?: string;
  /** Botón adicional opcional entre el principal y "Repetir" (p. ej. "Ir al bonus"). */
  extraLabel?: string;
  onExtra?: () => void;
  onRetry: () => void;
};

// Cierra un nivel de CUALQUIER curso: guarda el resultado en el sistema de
// progreso (una sola vez, aunque React re-renderice) y muestra la
// VictoryScreen compartida. Detecta si este resultado desbloqueó la insignia
// del curso comparando el progreso antes/después con la función pura de
// progress-storage (la misma que usa el contexto).
export default function LevelFinish({ courseId, levelId, levelLabel, outcome, onNextLevel, nextLabel, extraLabel, onExtra, onRetry }: Props) {
  const { progress, recordLevelResult } = useAgoraProgress();
  const tBadges = useTranslations("agora.badges");
  const recorded = useRef(false);
  const [badgeLabel, setBadgeLabel] = useState<string | undefined>(undefined);

  const levelDef = COURSES[courseId].levels.find((l) => l.id === levelId);
  const xpEarned = levelDef ? computeLevelXp(levelDef.baseXp, outcome.stars, outcome.hintsUsed) : 0;

  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    const after = previewResult(progress, courseId, levelId, { stars: outcome.stars, hintsUsed: outcome.hintsUsed });
    if (after.badges[courseId] && !progress.badges[courseId]) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- se calcula una sola vez al guardar el resultado
      setBadgeLabel(tBadges(COURSES[courseId].badgeId));
      reportCourseCompleted(courseId); // anónimo; apagado salvo que se active (Fase 5)
    }
    recordLevelResult(courseId, levelId, { stars: outcome.stars, hintsUsed: outcome.hintsUsed });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  return (
    <VictoryScreen
      courseId={courseId}
      levelLabel={levelLabel}
      stars={outcome.stars}
      xpEarned={xpEarned}
      elapsedSeconds={outcome.elapsedSeconds}
      hintsUsed={outcome.hintsUsed}
      failedAttempts={outcome.failedAttempts}
      newBadgeLabel={badgeLabel}
      onNextLevel={onNextLevel}
      nextLabel={nextLabel}
      extraLabel={extraLabel}
      onExtra={onExtra}
      onRetry={onRetry}
    />
  );
}
