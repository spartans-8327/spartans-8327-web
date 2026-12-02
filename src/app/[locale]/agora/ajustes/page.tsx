"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import AgoraDebugPanel from "@/components/agora/AgoraDebugPanel";

export default function AjustesPage() {
  const t = useTranslations("agora.ajustes");
  const { resetProgress } = useAgoraProgress();
  const [confirming, setConfirming] = useState(false);
  const [justReset, setJustReset] = useState(false);

  return (
    <div className="agora__pantalla agora-ajustes">
      <div style={{ position: "absolute", left: 20, top: 20 }}>
        <BackToSiteLink />
      </div>

      <div className="agora-ajustes__tarjeta">
        <h1>{t("titulo")}</h1>

        <section className="agora-ajustes__seccion">
          <h2>{t("reiniciarTitulo")}</h2>
          <p>{t("reiniciarDescripcion")}</p>

          {!confirming ? (
            <button
              type="button"
              className="agora__btn agora__btn--peligro"
              onClick={() => {
                setConfirming(true);
                setJustReset(false);
              }}
            >
              {t("reiniciarBoton")}
            </button>
          ) : (
            <div className="agora-ajustes__confirmacion" role="alertdialog" aria-labelledby="confirmar-titulo">
              <p id="confirmar-titulo" className="agora-ajustes__confirmacion-titulo">
                {t("confirmarTitulo")}
              </p>
              <p>{t("confirmarDescripcion")}</p>
              <div className="agora-ajustes__confirmacion-botones">
                <button
                  type="button"
                  className="agora__btn agora__btn--peligro"
                  onClick={() => {
                    resetProgress();
                    setConfirming(false);
                    setJustReset(true);
                  }}
                >
                  {t("confirmarSi")}
                </button>
                <button type="button" className="agora__btn agora__btn--secundario" onClick={() => setConfirming(false)}>
                  {t("confirmarNo")}
                </button>
              </div>
            </div>
          )}

          {justReset && <p className="agora-ajustes__aviso">{t("reiniciadoAviso")}</p>}
        </section>

        <AgoraDebugPanel />

        <Link href="/agora" className="agora__btn agora__btn--secundario">
          ← Ágora
        </Link>
      </div>
    </div>
  );
}
