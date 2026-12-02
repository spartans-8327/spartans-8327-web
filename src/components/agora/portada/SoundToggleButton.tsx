"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

// Silenciar/activar sonido es una preferencia puramente local — no necesita
// el sistema de progreso (fase 1, paso 3), por eso vive solo en estado de
// este botón. Las fases 2-4 (cuando haya sonidos reales que reproducir) leerán
// este mismo valor desde localStorage.
export default function SoundToggleButton() {
  const t = useTranslations("agora.portada");
  const [enabled, setEnabled] = useState(true);

  return (
    <button
      type="button"
      className="agora-portada__rb"
      aria-label={enabled ? t("sonidoDesactivar") : t("sonidoActivar")}
      aria-pressed={!enabled}
      onClick={() => setEnabled((v) => !v)}
    >
      {enabled ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          <path d="M17 8a5 5 0 0 1 0 8" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          <path d="M16 9l5 6M21 9l-5 6" />
        </svg>
      )}
    </button>
  );
}
