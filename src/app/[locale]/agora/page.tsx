import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import PortadaFondo from "@/components/agora/portada/PortadaFondo";
import SoundToggleButton from "@/components/agora/portada/SoundToggleButton";

// Portada de Ágora (diseño "Main" del kit): la puerta de entrada a los 3
// cursos. Las tres barritas de arriba a la izquierda (Logros, Insignias,
// Progreso) y el ajuste de la derecha llevan, por ahora, a las páginas
// puente de /agora/progreso y /agora/ajustes — la fase 1 (paso 5) las
// reemplaza por las pantallas reales.
export default function AgoraHomePage() {
  const t = useTranslations("agora.portada");

  return (
    <div className="agora__pantalla agora-portada">
      <PortadaFondo />

      <div className="agora-portada__volver">
        <BackToSiteLink />
      </div>

      <div className="agora-portada__barra">
        <div className="agora-portada__iconos">
          <Link href="/agora/progreso" className="agora-portada__icono">
            <span className="agora-portada__rb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
                <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </svg>
            </span>
            <span className="agora-portada__lbl">{t("logros")}</span>
          </Link>
          <Link href="/agora/progreso" className="agora-portada__icono">
            <span className="agora-portada__rb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="9" r="6" />
                <path d="M8.5 14 7 22l5-3 5 3-1.5-8" />
              </svg>
            </span>
            <span className="agora-portada__lbl">{t("insignias")}</span>
          </Link>
          <Link href="/agora/progreso" className="agora-portada__icono">
            <span className="agora-portada__rb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
              </svg>
            </span>
            <span className="agora-portada__lbl">{t("progreso")}</span>
          </Link>
        </div>

        <div className="agora-portada__iconos">
          <SoundToggleButton />
          <Link href="/agora/ajustes" className="agora-portada__icono">
            <span className="agora-portada__rb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3.2" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
              </svg>
            </span>
            <span className="agora-portada__lbl">{t("ajustes")}</span>
          </Link>
        </div>
      </div>

      <div className="agora-portada__hero">
        <p className="agora-portada__presenta">{t("presenta")}</p>
        <div className="agora-portada__titulos">
          <h1 className="agora-trazo">{t("titulo1")}</h1>
          <h1 className="agora-trazo">{t("titulo2")}</h1>
        </div>
        <p className="agora-portada__eslogan agora-trazo" style={{ textTransform: "none" }}>
          {t("eslogan")}
        </p>

        <div className="agora-portada__jugar-envoltura">
          <Link href="/agora/cursos" aria-label={t("jugar")} className="agora-portada__jugar">
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l10.5-6.5z" fill="#fff8e6" stroke="#4a1a0c" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <span className="agora-portada__jugar-texto">{t("jugar")}</span>
        </div>
      </div>

      <div className="agora-portada__pie">
        <div className="agora-portada__stats">
          <span>{t("statCursos")}</span>
          <span className="agora-portada__estrella">★</span>
          <span>{t("statDuracion")}</span>
          <span className="agora-portada__estrella">★</span>
          <span>{t("statGratis")}</span>
        </div>
        <span className="agora-portada__escuela">{t("escuela")}</span>
      </div>
    </div>
  );
}
