"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useArbolito, type CaptureMode } from "./session";

// Aviso de privacidad ANTES de encender la cámara (obligatorio en este
// curso). Si la persona acepta, se prueba la cámara una vez; si no hay
// permiso o no hay cámara, se ofrece el modo sin cámara.
export default function PrivacyGate({ onContinue, onBack }: { onContinue: (m: CaptureMode) => void; onBack: () => void }) {
  const t = useTranslations("agora.arbolito");
  const { camera, setMode } = useArbolito();
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<"denegada" | "sin-camara" | null>(null);

  async function enableCamera() {
    setChecking(true);
    setProblem(null);
    const r = await camera.start();
    camera.stop();
    setChecking(false);
    if (r === "lista") {
      setMode("camera");
      onContinue("camera");
    } else {
      setProblem(r === "sin-camara" ? "sin-camara" : "denegada");
    }
  }

  function noCam() {
    setMode("nocam");
    onContinue("nocam");
  }

  return (
    <div className="agora__pantalla ar-aviso">
      <div className="ar-aviso__caja" role="dialog" aria-labelledby="ar-aviso-titulo">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#7dff9a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
        <h1 id="ar-aviso-titulo">{t("avisoTitulo")}</h1>
        <p className="ar-aviso__grande">{t("avisoGrande")}</p>
        <ul>
          <li>{t("aviso1")}</li>
          <li>{t("aviso2")}</li>
          <li>{t("aviso3")}</li>
          <li>{t("aviso4")}</li>
        </ul>
        {problem && (
          <p className="ar-aviso__problema" role="alert">
            {problem === "denegada" ? t("camaraDenegada") : t("camaraNoHay")} {t("ofrecemosSinCamara")}
          </p>
        )}
        <div className="ar-aviso__botones">
          <button type="button" className="ar-btn ar-btn--verde ar-btn--grande" onClick={() => void enableCamera()} disabled={checking}>
            {checking ? t("probandoCamara") : t("usarCamara")}
          </button>
          <button type="button" className={`ar-btn ar-btn--grande ${problem ? "ar-btn--verde" : "ar-btn--claro"}`} onClick={noCam}>
            {t("jugarSinCamara")}
          </button>
        </div>
        <button type="button" className="ar-aviso__atras" onClick={onBack}>
          {t("volver")}
        </button>
      </div>
    </div>
  );
}
