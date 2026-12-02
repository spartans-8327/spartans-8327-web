import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BackToSiteLink from "@/components/agora/BackToSiteLink";

// Portada temporal: solo confirma que las rutas, las tipografías y el modo
// pantalla completa funcionan. El paso 2 la reemplaza por el diseño real
// (diseño "Main" del kit).
export default function AgoraHomePage() {
  const t = useTranslations("agora");

  return (
    <div className="agora__pantalla agora__pronto">
      <div style={{ position: "absolute", left: 20, top: 20 }}>
        <BackToSiteLink />
      </div>
      <h1>ÁGORA SPARTANS</h1>
      <p>{t("meta.description")}</p>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/agora/talos" className="agora__btn">
          Talos
        </Link>
        <Link href="/agora/caso" className="agora__btn">
          Expediente 8327
        </Link>
        <Link href="/agora/arbolito" className="agora__btn">
          El arbolito
        </Link>
      </div>
    </div>
  );
}
