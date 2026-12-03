"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useArbolito } from "./session";

// Pantalla de «cargando» para los niveles que usan visión artificial.
// TensorFlow.js, MobileNet y el KNN se descargan aquí, solo cuando alguien
// llega a un nivel que los necesita (no antes, y nunca en el resto del sitio).
export default function VisionGate({ children, onBack }: { children: ReactNode; onBack: () => void }) {
  const t = useTranslations("agora.arbolito");
  const { engine, engineStatus, loadEngine } = useArbolito();

  useEffect(() => {
    if (engineStatus === "idle") loadEngine();
  }, [engineStatus, loadEngine]);

  if (engine) {
    return (
      <>
        {engine.usingFallback && (
          <p className="ar-modo-basico" role="status">
            {t("modoBasico")}
          </p>
        )}
        {children}
      </>
    );
  }

  const paso = engineStatus === "modelo" ? 2 : 1;
  return (
    <div className="agora__pantalla ar-cargando" role="status" aria-live="polite">
      <Image src="/agora/personajes/lucero.svg" alt="" width={120} height={146} className="ar-cargando__lucero" />
      <h1>{t("cargandoTitulo")}</h1>
      {engineStatus === "error" ? (
        <>
          <p>{t("cargandoError")}</p>
          <button type="button" className="ar-btn ar-btn--verde" onClick={loadEngine}>
            {t("reintentar")}
          </button>
        </>
      ) : (
        <>
          <div className="ar-cargando__barra" aria-hidden="true">
            <div style={{ width: paso === 1 ? "35%" : "75%" }} />
          </div>
          <p>{paso === 1 ? t("cargandoTf") : t("cargandoModelo")}</p>
        </>
      )}
      <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={onBack}>
        {t("volverMapa")}
      </button>
    </div>
  );
}
