import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BackToSiteLink from "@/components/agora/BackToSiteLink";

// Pantalla "muy pronto" para un curso que todavía no se ha construido. Cada
// fase futura (2: arbolito, 3: talos, 4: caso) reemplaza la página que usa
// este componente por la experiencia jugable real.
export default function ComingSoonCourse({ courseName }: { courseName: string }) {
  const t = useTranslations("agora.comingSoon");

  return (
    <div className="agora__pantalla agora__pronto">
      <div style={{ position: "absolute", left: 20, top: 20 }}>
        <BackToSiteLink />
      </div>
      <h1>{courseName}</h1>
      <p>{t("title")}</p>
      <p>{t("body")}</p>
      <Link href="/agora" className="agora__btn">
        {t("backToCourses")}
      </Link>
    </div>
  );
}
