import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getRequiredLevels, type CourseId } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";

const COURSE_HREF: Record<CourseId, "/agora/talos" | "/agora/caso" | "/agora/arbolito"> = {
  talos: "/agora/talos",
  caso: "/agora/caso",
  arbolito: "/agora/arbolito",
};

const COURSE_IMAGE: Partial<Record<CourseId, string>> = {
  talos: "/agora/personajes/talos.svg",
  arbolito: "/agora/personajes/lucero.svg",
};

export default function CourseCard({ courseId, available }: { courseId: CourseId; available: boolean }) {
  const t = useTranslations("agora.cursos");
  const { getCourseCompletedCount } = useAgoraProgress();

  const requiredCount = getRequiredLevels(courseId).length;
  const completedCount = getCourseCompletedCount(courseId);
  const started = completedCount > 0;
  const finished = completedCount >= requiredCount;
  const progressPct = requiredCount > 0 ? Math.round((completedCount / requiredCount) * 100) : 0;
  const image = COURSE_IMAGE[courseId];

  const ctaLabel = finished ? t("repetir") : started ? t("continuar") : t("jugar");

  return (
    <article className={`agora-curso-tarjeta agora-curso-tarjeta--${courseId}`}>
      <div className="agora-curso-tarjeta__arte">
        {image ? (
          <Image src={image} alt="" width={160} height={160} className="agora-curso-tarjeta__imagen" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" className="agora-curso-tarjeta__icono-generico" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
            <path d="M15 15l6 6" />
          </svg>
        )}
        {!available && <span className="agora-curso-tarjeta__etiqueta agora-curso-tarjeta__etiqueta--pronto">{t("proximamente")}</span>}
      </div>

      <div className="agora-curso-tarjeta__info">
        <h3>{t(`${courseId}.nombre`)}</h3>
        <p className="agora-curso-tarjeta__subtitulo">{t(`${courseId}.subtitulo`)}</p>

        {available && (
          <div className="agora-curso-tarjeta__progreso">
            <div className="agora-curso-tarjeta__barra">
              <div className="agora-curso-tarjeta__barra-relleno" style={{ width: `${progressPct}%` }} />
            </div>
            <span>{t("niveles", { completados: completedCount, total: requiredCount })}</span>
          </div>
        )}

        {available ? (
          <Link href={COURSE_HREF[courseId]} className="agora__btn agora-curso-tarjeta__boton">
            {ctaLabel}
          </Link>
        ) : (
          <span className="agora__btn agora-curso-tarjeta__boton agora-curso-tarjeta__boton--deshabilitado" aria-disabled="true">
            {t("proximamente")}
          </span>
        )}
      </div>
    </article>
  );
}
