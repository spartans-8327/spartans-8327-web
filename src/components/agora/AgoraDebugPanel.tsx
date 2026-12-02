"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { COURSE_IDS, getRequiredLevels, type CourseId } from "@/lib/agora/catalog";
import VictoryScreen from "@/components/agora/VictoryScreen";

const COURSE_LABELS: Record<CourseId, string> = {
  talos: "Talos",
  caso: "Expediente 8327",
  arbolito: "Arbolito",
};

// Herramienta para probar insignias, rangos y el certificado sin tener que
// jugar los niveles reales (que todavía no existen en las fases 2-4).
// `process.env.NODE_ENV` se reemplaza en build time: en una build de
// producción esta condición es `false` de forma estática y el empaquetador
// elimina el panel entero — nunca llega al sitio publicado.
export default function AgoraDebugPanel() {
  if (process.env.NODE_ENV === "production") return null;
  return <AgoraDebugPanelContent />;
}

function AgoraDebugPanelContent() {
  const t = useTranslations("agora.ajustes");
  const { progress, recordLevelResult, totalXp } = useAgoraProgress();
  const [showVictory, setShowVictory] = useState(false);

  function completeCourse(courseId: CourseId) {
    for (const level of getRequiredLevels(courseId)) {
      recordLevelResult(courseId, level.id, { stars: 3, hintsUsed: 0 });
    }
  }

  return (
    <section className="agora-ajustes__seccion agora-ajustes__debug">
      <h2>{t("debugTitulo")}</h2>
      <p>{t("debugDescripcion")}</p>
      <div className="agora-ajustes__debug-botones">
        {COURSE_IDS.map((courseId) => (
          <button
            key={courseId}
            type="button"
            className="agora__btn agora__btn--secundario"
            onClick={() => completeCourse(courseId)}
          >
            {t("debugCompletarCurso", { curso: COURSE_LABELS[courseId] })}
          </button>
        ))}
        <button type="button" className="agora__btn agora__btn--secundario" onClick={() => setShowVictory(true)}>
          {t("debugVerVictoria")}
        </button>
      </div>

      <h3>{t("debugEstadoTitulo")}</h3>
      <p>Total XP: {totalXp}</p>
      <pre className="agora-ajustes__debug-json">{JSON.stringify(progress, null, 2)}</pre>

      {showVictory && (
        <div className="agora-ajustes__debug-overlay">
          <VictoryScreen
            courseId="talos"
            levelLabel="Nivel 2 · El latido de Talos"
            stars={2}
            xpEarned={32}
            elapsedSeconds={402}
            hintsUsed={1}
            newBadgeLabel="Forjador de Talos"
            onNextLevel={() => setShowVictory(false)}
            onRetry={() => setShowVictory(false)}
          />
        </div>
      )}
    </section>
  );
}
