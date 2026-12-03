"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import type { SignalId } from "@/lib/agora/vision/frames";
import { SIGNALS, signalName } from "@/lib/agora/content/arbolito";
import type { CaptureMode } from "./session";

export type TreeState = "off" | "luces" | "fiesta";

/** Ícono de cada señal: mano (con cámara) o dibujo (sin cámara). */
export function SignalIcon({ id, mode, size = 46 }: { id: SignalId; mode: CaptureMode; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "#0b1430", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (mode === "nocam") {
    if (id === "estrella")
      return (
        <svg {...common}>
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffd23f" />
        </svg>
      );
    if (id === "esfera")
      return (
        <svg {...common}>
          <circle cx="12" cy="13.5" r="7.5" fill="#ff5a4d" />
          <rect x="9.5" y="2.8" width="5" height="3.4" fill="#e8c35a" />
        </svg>
      );
    if (id === "campana")
      return (
        <svg {...common}>
          <path d="M8 6c0-3 8-3 8 0 1 4 4 6 5 11H3c1-5 4-7 5-11z" fill="#ff8ab0" />
          <circle cx="12" cy="20" r="2" fill="#e8c35a" />
        </svg>
      );
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M6.5 17.5l11-11" />
      </svg>
    );
  }
  if (id === "estrella")
    return (
      <svg {...common}>
        <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11V4a1.5 1.5 0 0 1 3 0v7V5.5a1.5 1.5 0 0 1 3 0V12v-2.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.5-2.7L4.5 15a1.5 1.5 0 0 1 2.4-1.8L8 14.5" />
      </svg>
    );
  if (id === "esfera")
    return (
      <svg {...common}>
        <rect x="6" y="8" width="12" height="11" rx="4" />
        <path d="M9 8V6.5M12 8V6M15 8V6.5M6 13H4.5a1.5 1.5 0 0 1 0-3H6" />
      </svg>
    );
  if (id === "campana")
    return (
      <svg {...common}>
        <path d="M9 13V4.5a1.5 1.5 0 0 1 3 0V12V5.5a1.5 1.5 0 0 1 3 0V13l1-2a1.5 1.5 0 0 1 2.6 1.5L16 19a5 5 0 0 1-4.5 3H11a5 5 0 0 1-5-5v-2.5a1.5 1.5 0 0 1 3 0" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M6.5 17.5l11-11" />
    </svg>
  );
}

const BULBS: { x: number; y: number; c: string }[] = [
  { x: 270, y: 168, c: "#ff3b3b" },
  { x: 324, y: 204, c: "#ffd23f" },
  { x: 250, y: 246, c: "#33e1ff" },
  { x: 342, y: 262, c: "#ff3b3b" },
  { x: 290, y: 300, c: "#ffd23f" },
  { x: 220, y: 346, c: "#ff8ab0" },
  { x: 380, y: 346, c: "#33e1ff" },
  { x: 310, y: 352, c: "#ffd23f" },
];

/** El arbolito de la plaza (diseño ArbolitoNivel): apagado, con luces o en modo fiesta. */
export function TreeScene({ state, className }: { state: TreeState; className?: string }) {
  const on = state !== "off";
  return (
    <svg viewBox="0 0 600 500" className={`ar-arbol ar-arbol--${state} ${className ?? ""}`} role="img" aria-label={on ? "Arbolito encendido en la plaza" : "Arbolito apagado en la plaza"}>
      <g fill="#fff">
        <circle cx="60" cy="60" r="2" />
        <circle cx="520" cy="40" r="2" />
        <circle cx="470" cy="140" r="2" />
        <circle cx="120" cy="170" r="2" />
      </g>
      <path d="M0 6 Q150 50 300 6 Q450 50 600 6" stroke="#0b1430" strokeWidth="3" fill="none" />
      <g stroke="#0b1430" strokeWidth="2">
        <rect x="40" y="18" width="34" height="34" fill="#e23b26" />
        <rect x="130" y="30" width="34" height="34" fill="#3cc65a" />
        <rect x="420" y="30" width="34" height="34" fill="#ffd23f" />
        <rect x="510" y="18" width="34" height="34" fill="#fff" />
      </g>
      <rect y="430" width="600" height="70" fill="#2a2f6a" />
      <g transform="translate(110 0)">
        {on && <circle cx="300" cy="250" r="190" fill="#ffd23f" opacity=".14" className="ar-arbol__halo" />}
        <g stroke="#0b1430" strokeWidth="6" strokeLinejoin="round">
          <polygon points="300,90 240,180 262,180 214,268 238,268 180,370 420,370 362,268 386,268 338,180 360,180" fill={on ? "#2f9b4a" : "#1f5a3a"} />
          <rect x="280" y="370" width="40" height="44" fill="#6b4423" />
          <rect x="250" y="412" width="100" height="50" rx="8" fill="#a3271f" />
          <polygon points="300,46 311,74 342,74 317,92 326,122 300,104 274,122 283,92 258,74 289,74" fill={on ? "#ffd23f" : "#5a5f7a"} />
        </g>
        {on && <circle cx="300" cy="86" r="44" fill="#ffd23f" opacity=".25" />}
        <path d="M232 220 Q300 250 362 206" stroke={on ? "#ffcf6a" : "#5a5f7a"} strokeWidth="5" fill="none" />
        <path d="M206 318 Q300 350 396 304" stroke={on ? "#ffcf6a" : "#5a5f7a"} strokeWidth="5" fill="none" />
        <g stroke="#0b1430" strokeWidth="3">
          {BULBS.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r="11" fill={on ? b.c : "#4a5070"} className={state === "fiesta" ? "ar-bombilla ar-bombilla--fiesta" : "ar-bombilla"} style={state === "fiesta" ? { animationDelay: `${i * 0.12}s` } : undefined} />
          ))}
        </g>
        {state === "fiesta" && (
          <g className="ar-confeti">
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={i} x={170 + ((i * 53) % 260)} y={40 + ((i * 37) % 120)} width="8" height="12" fill={["#ff3b3b", "#ffd23f", "#33e1ff", "#ff8ab0", "#7dff9a"][i % 5]} style={{ animationDelay: `${(i % 7) * 0.15}s` }} />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
}

/** Barras de «lo que ve Lucero» con la línea blanca del umbral. */
export function ConfidenceBars({
  classes,
  confidences,
  threshold,
  mode,
  empty,
}: {
  classes: SignalId[];
  confidences: Record<string, number> | null;
  threshold: number;
  mode: CaptureMode;
  empty: string;
}) {
  return (
    <div className="ar-confianza" aria-live="polite">
      <span className="ar-confianza__titulo">LO QUE VE LUCERO</span>
      {classes.map((id) => {
        const v = confidences?.[id] ?? 0;
        const pct = Math.round(v * 100);
        return (
          <div className="ar-barra-fila" key={id}>
            <span>{signalName(id, mode)}</span>
            <div className="ar-barra" role="img" aria-label={`${signalName(id, mode)}: ${pct}%`}>
              <div className="ar-barra__relleno" style={{ width: `${pct}%`, background: SIGNALS[id].color }} />
              <div className="ar-barra__umbral" style={{ left: `${threshold * 100}%` }} />
            </div>
            <span>{confidences ? `${pct}%` : "?"}</span>
          </div>
        );
      })}
      <span className="ar-confianza__nota">{confidences ? `Línea blanca = umbral de confianza (${Math.round(threshold * 100)}%)` : empty}</span>
    </div>
  );
}

/** Lucero habla: cara + globo de diálogo + botón de pista. */
export function LuceroBubble({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="ar-lucero">
      <Image src="/agora/personajes/lucero-cara.svg" alt="Lucero" width={72} height={72} className="ar-lucero__cara" />
      <div className="ar-lucero__globo">
        <span className="ar-lucero__nombre">Lucero:</span> {children}
      </div>
      {action}
    </div>
  );
}
