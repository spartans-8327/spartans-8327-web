"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { COURSE_IDS } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import AgoraNavBar from "@/components/agora/AgoraNavBar";

export default function CertificadosIndexPage() {
  const t = useTranslations("agora.certificado");
  const tCursos = useTranslations("agora.cursos");
  const { isCourseComplete } = useAgoraProgress();

  return (
    <div className="agora__pantalla agora-cursos">
      <div className="agora-cursos__centro">
        <div className="agora-cursos__encabezado">
          <BackToSiteLink />
        </div>

        <div className="agora-cursos__titulo">
          <h1>{t("indiceTitulo")}</h1>
          <p>{t("indiceAyuda")}</p>
        </div>

        <div className="agora-cursos__tarjetas">
          {COURSE_IDS.map((courseId) => {
            const complete = isCourseComplete(courseId);
            return (
              <article key={courseId} className={`agora-curso-tarjeta agora-curso-tarjeta--${courseId}`}>
                <div className="agora-curso-tarjeta__info" style={{ paddingTop: 18 }}>
                  <h3>{tCursos(`${courseId}.nombre`)}</h3>
                  <p className="agora-curso-tarjeta__subtitulo">{tCursos(`${courseId}.subtitulo`)}</p>
                  {complete ? (
                    <Link href={`/agora/certificado/${courseId}`} className="agora__btn agora-curso-tarjeta__boton">
                      {t("obtenerCertificado")}
                    </Link>
                  ) : (
                    <p className="agora-certificado__pendiente-aviso">{t("cursoPendiente")}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <AgoraNavBar />
    </div>
  );
}
