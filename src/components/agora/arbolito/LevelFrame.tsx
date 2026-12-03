"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

type Props = {
  levelNumber: number;
  title: string;
  meta: string;
  minutesLeft: number;
  seconds: number;
  clockLabel?: string;
  onExit: () => void;
  children: ReactNode;
};

function mmss(total: number) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// Marco común de los niveles del arbolito (diseño ArbolitoNivel): barra
// lateral con los minutos antes de la medianoche, barra con el reloj de
// arena, encabezado con nivel + meta, y el contenido en una cuadrícula que en
// el celular se vuelve una sola columna.
export default function LevelFrame({ levelNumber, title, meta, minutesLeft, seconds, clockLabel, onExit, children }: Props) {
  const t = useTranslations("agora.arbolito");
  return (
    <div className="agora__pantalla ar-nivel">
      <aside className="ar-lateral ar-lateral--izq" aria-hidden="true">
        <div className="ar-lateral__texto">
          <span>{minutesLeft}</span> {t("minAntesMedianoche")}
        </div>
      </aside>
      <aside className="ar-lateral ar-lateral--der" aria-hidden="true">
        <svg width="40" height="108" viewBox="0 0 56 150">
          <rect x="4" y="2" width="48" height="10" rx="4" fill="#33e1ff" />
          <rect x="4" y="138" width="48" height="10" rx="4" fill="#33e1ff" />
          <path d="M10 12 C10 50 46 56 46 75 C46 94 10 100 10 138 M46 12 C46 50 10 56 10 75 C10 94 46 100 46 138" fill="none" stroke="#bff8ff" strokeWidth="3" />
          <path d="M18 40 C22 54 34 54 38 40 Z" fill="#33e1ff" />
          <path d="M12 136 C14 112 42 112 44 136 Z" fill="#33e1ff" />
        </svg>
        <span>{clockLabel ?? mmss(seconds)}</span>
      </aside>

      <header className="ar-nivel__cabeza">
        <button type="button" className="ar-salir" onClick={onExit} aria-label={t("volverMapa")}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b1430" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="ar-nivel__titulo">
          <span className="ar-nivel__num">{levelNumber === 0 ? t("prologo") : levelNumber >= 8 ? t("bonus") : t("nivelDe", { n: levelNumber, total: 7 })}</span>
          <h1>{title}</h1>
        </div>
        <div className="ar-nivel__meta">
          <span>{t("meta")}</span>
          <strong>{meta}</strong>
        </div>
      </header>

      <div className="ar-nivel__cuerpo">{children}</div>
    </div>
  );
}
