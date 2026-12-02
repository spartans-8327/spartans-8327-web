"use client";

import { useTranslations } from "next-intl";
import { COURSE_IDS } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import AgoraNavBar from "@/components/agora/AgoraNavBar";
import CourseProgressCard from "@/components/agora/progreso/CourseProgressCard";
import BadgesRow from "@/components/agora/cursos/BadgesRow";

export default function ProgresoPage() {
  const t = useTranslations("agora.progreso");
  const tCursos = useTranslations("agora.cursos");
  const { totalXp, totalStars, globalLevel } = useAgoraProgress();

  return (
    <div className="agora__pantalla agora-cursos">
      <div className="agora-cursos__centro">
        <div className="agora-cursos__encabezado">
          <BackToSiteLink />
          <div className="agora-stats-bar">
            <div className="agora-stats-bar__pastilla agora-stats-bar__pastilla--nivel">
              <span className="agora-stats-bar__nivel-numero">{globalLevel}</span>
              <span>{tCursos("nivel")}</span>
            </div>
            <div className="agora-stats-bar__pastilla">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
                  fill="#ffd23f"
                  stroke="#a86b00"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{totalStars}</span>
            </div>
            <div className="agora-stats-bar__pastilla">
              <span className="agora-stats-bar__xp-numero">{totalXp}</span>
              <span>{tCursos("xpTotal")}</span>
            </div>
          </div>
        </div>

        <div className="agora-cursos__titulo">
          <h1>{t("titulo")}</h1>
          <p>{t("xpGlobalAviso")}</p>
        </div>

        <div className="agora-progreso__cursos">
          {COURSE_IDS.map((courseId) => (
            <CourseProgressCard key={courseId} courseId={courseId} />
          ))}
        </div>

        <BadgesRow />
      </div>

      <AgoraNavBar />
    </div>
  );
}
