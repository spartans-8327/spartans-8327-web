import { forwardRef, useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { CourseId, Rank } from "@/lib/agora/catalog";

export type CertificateArtProps = {
  courseId: CourseId;
  /** Nombre que escribió la persona (puede venir vacío mientras no lo ha escrito). */
  name: string;
  dateLabel: string;
  folio: string;
  starsEarned: number;
  starsMax: number;
  rank: Rank;
  badgeLabel: string;
  minutes: number;
};

export const CERT_DESIGN_WIDTH = 1280;
export const CERT_DESIGN_HEIGHT = 630;

// Colores propios del certificado (del diseño Certificado.dc.html) — el
// verde oscuro de fondo de Arbolito aquí es distinto del fondo de su propia
// portada (--ag-arbolito-fondo); son paletas pensadas para pantallas
// distintas, no el mismo token.
const CERT_COLORS: Record<CourseId, { acc: string; dark: string }> = {
  talos: { acc: "#a8432a", dark: "#2b1610" },
  caso: { acc: "#6a2c8c", dark: "#1d1240" },
  arbolito: { acc: "#1f6b45", dark: "#0b2a1e" },
};

const CONFETTI: { left: number; top: number; color: string; rotate: number }[] = [
  { left: 50, top: 80, color: "#e0c27a", rotate: 20 },
  { left: 64, top: 420, color: "acc", rotate: -30 },
  { left: 36, top: 250, color: "#fff7e0", rotate: 60 },
  { left: 1200, top: 120, color: "acc", rotate: -20 },
  { left: 1214, top: 380, color: "#e0c27a", rotate: 35 },
  { left: 1190, top: 540, color: "#fff7e0", rotate: -55 },
];

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg width="110" height="56" viewBox="0 0 120 60" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M116 54 Q70 50 14 12" stroke="#b8893a" strokeWidth="2.4" fill="none" />
      <g fill="#b8893a">
        <ellipse cx="98" cy="44" rx="9" ry="3.6" transform="rotate(-40 98 44)" />
        <ellipse cx="96" cy="54" rx="9" ry="3.6" transform="rotate(20 96 54)" />
        <ellipse cx="78" cy="37" rx="9" ry="3.6" transform="rotate(-48 78 37)" />
        <ellipse cx="74" cy="48" rx="9" ry="3.6" transform="rotate(10 74 48)" />
        <ellipse cx="58" cy="28" rx="8.5" ry="3.4" transform="rotate(-56 58 28)" />
        <ellipse cx="53" cy="40" rx="8.5" ry="3.4" transform="rotate(0 53 40)" />
        <ellipse cx="40" cy="20" rx="8" ry="3.2" transform="rotate(-62 40 20)" />
        <ellipse cx="34" cy="31" rx="8" ry="3.2" transform="rotate(-10 34 31)" />
        <ellipse cx="18" cy="10" rx="7" ry="3" transform="rotate(-30 18 10)" />
      </g>
    </svg>
  );
}

function CourseIcon({ courseId }: { courseId: CourseId }) {
  if (courseId === "talos")
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff7e0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.5 7.2C7.5 2.8 16.5 2.8 16.5 7.2" />
        <path d="M12 6c5.4 0 8 3.4 8 7.1 0 4-3 5.9-8 5.9s-8-1.9-8-5.9C4 9.4 6.6 6 12 6z" />
        <rect x="7" y="10" width="10" height="6.6" rx="3.2" />
        <circle cx="9.9" cy="13.2" r=".9" fill="#fff7e0" />
        <circle cx="14.1" cy="13.2" r=".9" fill="#fff7e0" />
      </svg>
    );
  if (courseId === "caso")
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff7e0" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <circle cx="10" cy="10" r="6" />
        <path d="M15 15l6 6" />
      </svg>
    );
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff7e0" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2l-5 7h3l-5 7h14l-5-7h3z" />
      <path d="M12 16v5" />
    </svg>
  );
}

function LogoMask({
  src,
  width,
  height,
  color,
  alt,
  style,
}: {
  src: string;
  width: number;
  height: number;
  color: string;
  alt: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      style={{
        width,
        height,
        background: color,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        ...style,
      }}
    />
  );
}

// El certificado es un "póster" de tamaño fijo (CERT_DESIGN_WIDTH x
// CERT_DESIGN_HEIGHT): a propósito usa posiciones en píxeles, igual que el
// diseño original, en vez del enfoque responsive (clamp(), grid) del resto de
// Ágora — tiene que verse IGUAL en celular (reducido) y en el PDF descargado,
// no reacomodarse. Quien lo usa (la página /agora/certificado/[curso]) se
// encarga de escalarlo visualmente a pantallas chicas.
const CertificateArt = forwardRef<HTMLDivElement, CertificateArtProps>(function CertificateArt(
  { courseId, name, dateLabel, folio, starsEarned, starsMax, rank, badgeLabel, minutes },
  ref
) {
  const t = useTranslations("agora.certificado");
  const tCursos = useTranslations("agora.cursos");
  const tRango = useTranslations("agora.rangos");
  const colors = CERT_COLORS[courseId];
  // El nombre va en UNA línea: la letra se achica sola (mínimo 26 px) hasta
  // caber, sin cambiar la altura del renglón.
  const nameRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    el.style.fontSize = "60px";
    const avail = 640;
    const w = el.scrollWidth;
    if (w > avail) el.style.fontSize = `${Math.max(26, Math.floor((60 * avail) / w))}px`;
  }, [name]);

  return (
    <div
      ref={ref}
      style={{
        width: CERT_DESIGN_WIDTH,
        height: CERT_DESIGN_HEIGHT,
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Nunito', sans-serif",
        background: colors.dark,
      }}
    >
      {CONFETTI.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 12,
            height: 20,
            borderRadius: 3,
            left: c.left,
            top: c.top,
            background: c.color === "acc" ? colors.acc : c.color,
            transform: `rotate(${c.rotate}deg)`,
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 14,
          width: 1060,
          height: 590,
          background: "radial-gradient(ellipse at 50% 42%, #fffaf0 0%, #f8edd4 55%, #ead6ad 100%)",
          border: "4px solid #3b2a1e",
          boxSizing: "border-box",
          boxShadow: "0 14px 0 rgba(0,0,0,.35)",
          overflow: "hidden",
        }}
      >
        <svg aria-hidden="true" width="1052" height="582" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <pattern id={`meandro-${courseId}`} width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M2 24V2h20v16H9V9h7v4" fill="none" stroke={colors.acc} strokeWidth="2.6" />
            </pattern>
          </defs>
          <rect x="8" y="8" width="1036" height="26" fill={`url(#meandro-${courseId})`} />
          <rect x="8" y="548" width="1036" height="26" fill={`url(#meandro-${courseId})`} />
          <rect x="8" y="34" width="26" height="514" fill={`url(#meandro-${courseId})`} />
          <rect x="1018" y="34" width="26" height="514" fill={`url(#meandro-${courseId})`} />
          <rect x="42" y="42" width="968" height="498" fill="none" stroke="#b8893a" strokeWidth="2.5" />
          <rect x="48" y="48" width="956" height="486" fill="none" stroke="#b8893a" strokeWidth="1" />
          <g fill="#b8893a">
            <circle cx="21" cy="21" r="10" />
            <circle cx="1031" cy="21" r="10" />
            <circle cx="21" cy="561" r="10" />
            <circle cx="1031" cy="561" r="10" />
          </g>
          <g fill="#fff7e0">
            <circle cx="21" cy="21" r="4" />
            <circle cx="1031" cy="21" r="4" />
            <circle cx="21" cy="561" r="4" />
            <circle cx="1031" cy="561" r="4" />
          </g>
        </svg>

        <LogoMask
          src="/agora/logos/escudo_mask.png"
          width={330}
          height={546}
          color={colors.acc}
          alt=""
          style={{ position: "absolute", left: 361, top: 30, opacity: 0.07 }}
        />

        <div style={{ position: "absolute", left: 66, top: 56, display: "flex", alignItems: "center", gap: 14 }}>
          <LogoMask src="/agora/logos/cbtis_mask.png" width={88} height={87} color="#4a3424" alt={t("cbtisAlt")} />
          <LogoMask src="/agora/logos/dgeti_mask.png" width={70} height={86} color="#4a3424" alt={t("dgetiAlt")} />
        </div>

        <div style={{ position: "absolute", left: 300, right: 300, top: 62, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: 24, fontWeight: 800, letterSpacing: 8, color: "#3b2a1e" }}>
            {t("agoraSpartans").toUpperCase()}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 10, width: 300 }}>
            <span style={{ flex: 1, height: 2, background: "#b8893a" }} />
            <span style={{ width: 10, height: 10, background: "#b8893a", transform: "rotate(45deg)" }} />
            <span style={{ flex: 1, height: 2, background: "#b8893a" }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 5, color: "#8a6a3a" }}>{t("cursosGratuitos").toUpperCase()}</span>
        </div>

        <div style={{ position: "absolute", right: 66, top: 52, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
            <span style={{ fontFamily: "'Cinzel', serif", fontSize: 15, fontWeight: 800, color: "#3b2a1e", letterSpacing: 1 }}>
              {t("firmaSpartans")}
            </span>
            <span style={{ fontSize: 11, fontWeight: 900, color: "#8a6a3a", letterSpacing: 1 }}>{t("primeraTechChallenge").toUpperCase()}</span>
          </div>
          <LogoMask src="/agora/logos/escudo_mask.png" width={58} height={96} color={colors.acc} alt={t("escudoAlt")} />
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 156, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: 38, fontWeight: 800, color: colors.acc, lineHeight: 1.2 }}>
            {t("tituloCertificado")}
          </span>
          <span style={{ fontSize: 15, fontWeight: 900, letterSpacing: 3, color: "#8a6a3a", marginTop: 4 }}>{t("seOtorgaA").toUpperCase()}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: -2 }}>
            <Laurel />
            <span
              ref={nameRef}
              style={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: 60,
                color: name ? "#3b2a1e" : "#b8a67c",
                height: 69,
                lineHeight: "69px",
                whiteSpace: "nowrap",
                padding: "0 10px",
                borderBottom: "2px solid #b8893a",
                minWidth: 440,
                maxWidth: 660,
                display: "inline-block",
                overflow: "hidden",
                textAlign: "center",
              }}
            >
              {name || t("nombrePlaceholder")}
            </span>
            <Laurel flip />
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: "#3b2a1e", maxWidth: 720, lineHeight: 1.45, marginTop: 10 }}>
            {tCursos(`${courseId}.certificado.logro`)}, al completar el curso{" "}
            <b style={{ fontWeight: 900, color: colors.acc }}>«{tCursos(`${courseId}.nombre`)}»</b>: {tCursos(`${courseId}.certificado.tema`)} (
            {minutes} minutos).
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: colors.acc,
                border: "3px solid #b8893a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CourseIcon courseId={courseId} />
            </div>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                height: 40,
                padding: "0 16px",
                borderRadius: 999,
                fontWeight: 900,
                fontSize: 15,
                color: "#3b2a1e",
                background: "#e0c27a",
                border: "2px solid #b8893a",
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
                  fill="#fff7e0"
                  stroke="#3b2a1e"
                  strokeWidth="1.6"
                />
              </svg>
              {t("estrellasChip", { estrellas: `${starsEarned} / ${starsMax}` })}
            </span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                height: 40,
                padding: "0 16px",
                borderRadius: 999,
                fontWeight: 900,
                fontSize: 15,
                color: "#3b2a1e",
                background: "rgba(255,255,255,.55)",
                border: `2px solid ${colors.acc}`,
              }}
            >
              {t("rangoChip", { rango: tRango(rank) })}
            </span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                height: 40,
                padding: "0 16px",
                borderRadius: 999,
                fontWeight: 900,
                fontSize: 15,
                color: "#3b2a1e",
                background: "rgba(255,255,255,.55)",
                border: `2px solid ${colors.acc}`,
              }}
            >
              {t("insigniaChip", { insignia: badgeLabel })}
            </span>
          </div>
        </div>

        <div style={{ position: "absolute", left: 96, right: 96, bottom: 46, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 310 }}>
            <span style={{ fontFamily: "'Cinzel', serif", fontSize: 18, fontWeight: 600, color: "#3b2a1e" }}>{dateLabel}</span>
            <span
              style={{
                width: 290,
                whiteSpace: "nowrap",
                borderTop: "2px solid #3b2a1e",
                marginTop: 4,
                paddingTop: 4,
                fontSize: 13,
                fontWeight: 800,
                color: "#8a6a3a",
                textAlign: "center",
              }}
            >
              {t("fechaFolio", { folio })}
            </span>
          </div>
          <div style={{ position: "relative", width: 104, height: 104, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="104" height="104" viewBox="0 0 118 118" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }}>
              <path
                d="M40 92 L30 118 L44 110 L52 118 L56 96Z M78 92 L88 118 L74 110 L66 118 L62 96Z"
                fill={colors.acc}
                stroke="#3b2a1e"
                strokeWidth="1.5"
              />
              <circle cx="59" cy="56" r="50" fill={colors.acc} stroke="#3b2a1e" strokeWidth="2" />
              <circle cx="59" cy="56" r="40" fill="none" stroke="#e0c27a" strokeWidth="2" strokeDasharray="3 4" />
              <circle cx="59" cy="56" r="46" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="2" />
            </svg>
            <LogoMask
              src="/agora/logos/casco_mask.png"
              width={40}
              height={57}
              color="#e0c27a"
              alt={t("cascoAlt")}
              style={{ position: "relative", marginTop: -8 }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 310 }}>
            <span style={{ fontFamily: "'Cinzel', serif", fontSize: 18, fontWeight: 600, color: "#3b2a1e" }}>{t("firmaSpartans")}</span>
            <span
              style={{
                width: 290,
                whiteSpace: "nowrap",
                borderTop: "2px solid #3b2a1e",
                marginTop: 4,
                paddingTop: 4,
                fontSize: 13,
                fontWeight: 800,
                color: "#8a6a3a",
                textAlign: "center",
              }}
            >
              {t("coordinacion")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateArt;
