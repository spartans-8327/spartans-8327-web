import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BackToSiteLink from "@/components/agora/BackToSiteLink";

// Pantalla "muy pronto" para cualquier parte de Ágora que todavía no se ha
// construido (un curso, o una pantalla de apoyo como Progreso/Ajustes). Cada
// fase futura reemplaza la página que usa este componente por la pantalla real.
export default function ComingSoonCourse({ title }: { title: string }) {
  const t = useTranslations("agora.comingSoon");

  return (
    <div className="agora__pantalla agora__pronto">
      <div style={{ position: "absolute", left: 20, top: 20 }}>
        <BackToSiteLink />
      </div>
      <h1>{title}</h1>
      <p>{t("title")}</p>
      <p>{t("body")}</p>
      <Link href="/agora" className="agora__btn">
        {t("backToCourses")}
      </Link>
    </div>
  );
}
