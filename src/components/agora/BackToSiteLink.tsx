import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Botón fijo para salir de Ágora y volver a la web principal de Spartans
// 8327 — necesario porque dentro de /agora no se muestra el Header del sitio.
export default function BackToSiteLink({ className }: { className?: string }) {
  const t = useTranslations("agora");

  return (
    <Link href="/" className={`agora__volver ${className ?? ""}`.trim()}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {t("backToSite")}
    </Link>
  );
}
