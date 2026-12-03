"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

function fmt(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

// Portada del curso (diseño ArbolitoPortada): plaza de noche, papel picado,
// kiosco, el arbolito apagado y Lucero. El reloj es decorativo: cuenta hacia
// atrás desde 59:59 para dar la sensación de «falta poco para la medianoche».
export default function Portada({ onPlay }: { onPlay: () => void }) {
  const t = useTranslations("agora.arbolito");
  const [left, setLeft] = useState(3599);
  useEffect(() => {
    const id = window.setInterval(() => setLeft((n) => (n <= 1 ? 3599 : n - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="agora__pantalla ar-portada">
      <svg className="ar-portada__fondo" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="#fff">
          <circle cx="120" cy="300" r="2" />
          <circle cx="560" cy="80" r="2.5" />
          <circle cx="680" cy="160" r="2" />
          <circle cx="1180" cy="110" r="2" />
          <circle cx="1040" cy="200" r="2.5" />
          <circle cx="460" cy="260" r="2" />
          <circle cx="620" cy="300" r="2" />
        </g>
        <circle cx="1160" cy="140" r="44" fill="#fff6d6" />
        <circle cx="1178" cy="128" r="40" fill="#1b2a6b" />
        <g fill="#151c48">
          <rect x="0" y="470" width="140" height="140" />
          <rect x="150" y="500" width="120" height="110" />
          <path d="M440 610 V400 h40 v-60 l20 -30 20 30 v60 h40 v210z" />
          <rect x="560" y="470" width="110" height="140" />
          <rect x="1060" y="460" width="220" height="150" />
        </g>
        <g fill="#ffcf6a">
          <rect x="30" y="500" width="18" height="22" />
          <rect x="80" y="540" width="18" height="22" />
          <rect x="190" y="530" width="18" height="22" />
          <rect x="490" y="430" width="20" height="30" />
          <rect x="590" y="500" width="18" height="22" />
          <rect x="1100" y="500" width="18" height="22" />
          <rect x="1200" y="490" width="18" height="22" />
        </g>
        <path d="M0 8 Q320 70 640 8 Q960 70 1280 8" stroke="#0b1430" strokeWidth="3" fill="none" />
        <g stroke="#0b1430" strokeWidth="2">
          {[60, 170, 280, 390, 500, 740, 850, 960, 1070, 1180].map((x, i) => (
            <path key={x} d={`M${x} ${[22, 38, 50, 54, 46, 46, 54, 50, 38, 22][i]} h44 v44 l-6 -6 -6 6 -6 -6 -6 6 -6 -6 -6 6 -6 -6 -2 2z`} fill={["#e23b26", "#3cc65a", "#ffd23f", "#fff"][i % 4]} />
          ))}
        </g>
        <g stroke="#0b1430" strokeWidth="5">
          <path d="M1010 400 Q1110 330 1210 400 Z" fill="#2f9b4a" />
          <rect x="1004" y="398" width="212" height="14" fill="#e8dcc0" />
          {[1020, 1074, 1134, 1188].map((x) => (
            <rect key={x} x={x} y="412" width="12" height="150" fill="#e8dcc0" />
          ))}
          <rect x="994" y="560" width="232" height="34" fill="#c9b892" />
        </g>
        <path d="M0 600 H1280 V720 H0Z" fill="#2a2f6a" />
        <g stroke="#3a4080" strokeWidth="3">
          <path d="M0 640 H1280" />
          <path d="M0 680 H1280" />
        </g>
        <g stroke="#0b1430" strokeWidth="6" strokeLinejoin="round">
          <polygon points="860,96 790,210 818,210 760,320 790,320 720,450 1000,450 930,320 960,320 902,210 930,210" fill="#1f5a3a" />
          <rect x="836" y="450" width="48" height="56" fill="#6b4423" />
          <rect x="800" y="506" width="120" height="66" rx="8" fill="#a3271f" />
          <polygon points="860,50 872,82 906,82 879,102 889,134 860,114 831,134 841,102 814,82 848,82" fill="#5a5f7a" />
        </g>
        <g fill="#4a5070" stroke="#0b1430" strokeWidth="3">
          {[[830, 200], [884, 240], [812, 286], [900, 300], [850, 350], [780, 410], [944, 410], [870, 420]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="11" />
          ))}
        </g>
      </svg>

      <Link href="/agora/cursos" className="ar-portada__volver" aria-label={t("volverCursos")}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0b1430" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>

      <div className="ar-portada__contenido">
        <h1 className="ar-titulo">
          <span className="ar-titulo__1">EL ARBOLITO</span>
          <span className="ar-titulo__2">QUE APRENDIÓ A VER</span>
        </h1>

        <div className="ar-reloj">
          <svg width="40" height="48" viewBox="0 0 24 30" aria-hidden="true">
            <path d="M4 2h16M4 28h16M6 2c0 8 12 8 12 13S6 20 6 28M18 2c0 8-12 8-12 13s12 5 12 13" fill="none" stroke="#33e1ff" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M8 25c1-3 7-3 8 0z" fill="#33e1ff" />
          </svg>
          <div>
            <span>{t("faltaMedianoche")}</span>
            <strong>{fmt(left)}</strong>
          </div>
        </div>

        <button type="button" className="ar-btn ar-btn--verde ar-btn--enorme" onClick={onPlay}>
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffd23f" stroke="#0b1430" strokeWidth="2" />
          </svg>
          {t("enciendeArbol")}
        </button>

        <p className="ar-privacidad-chip">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dff9a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          {t("fotosNoSalen")}
        </p>
      </div>

      <div className="ar-portada__lucero">
        <div className="ar-portada__globo">
          <span>Lucero:</span> {t("luceroPortada")}
        </div>
        <Image src="/agora/personajes/lucero.svg" alt={t("luceroAlt")} width={150} height={182} priority />
      </div>
    </div>
  );
}
