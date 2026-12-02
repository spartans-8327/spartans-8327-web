"use client";

import { useTranslations } from "next-intl";
import { COURSE_IDS, COURSES } from "@/lib/agora/catalog";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import AgoraNavBar from "@/components/agora/AgoraNavBar";
import TopStatsBar from "@/components/agora/cursos/TopStatsBar";
import CourseCard from "@/components/agora/cursos/CourseCard";
import BadgesRow from "@/components/agora/cursos/BadgesRow";

// Pantalla "Elegir curso" (diseño Cursos). Los 3 cursos son independientes:
// se muestran en el mismo orden siempre y ninguno bloquea a otro. Un curso
// con `available: false` en el catálogo (todavía no construido) muestra su
// tarjeta completa, solo que con "Próximamente" en vez del botón de jugar.
export default function CursosPage() {
  const t = useTranslations("agora.cursos");

  return (
    <div className="agora__pantalla agora-cursos">
      <div className="agora-cursos__centro">
        <div className="agora-cursos__encabezado">
          <BackToSiteLink />
          <TopStatsBar />
        </div>

        <div className="agora-cursos__titulo">
          <h1>{t("titulo")}</h1>
          <p>{t("ayuda")}</p>
        </div>

        <div className="agora-cursos__tarjetas">
          {COURSE_IDS.map((courseId) => (
            <CourseCard key={courseId} courseId={courseId} available={COURSES[courseId].available} />
          ))}
        </div>

        <BadgesRow />
      </div>

      <AgoraNavBar />
    </div>
  );
}
