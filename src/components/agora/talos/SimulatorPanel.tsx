"use client";

import { LED_PINS } from "@/lib/agora/talos/program";
import type { SimEvent, SimState } from "@/lib/agora/talos/simulator";
import { highIntervals } from "@/lib/agora/talos/simulator";
import { TALOS } from "@/lib/agora/content/talos";

type Props = {
  state: SimState;
  controles: { boton?: boolean; luz?: boolean };
  /** Los controles manuales solo funcionan en la prueba a mano. */
  manual: boolean;
  onButton: (down: boolean) => void;
  onLight: (v: number) => void;
};

const LEDS = [
  { id: "rojo", pin: LED_PINS.rojo, color: "#ff3b30" },
  { id: "amarillo", pin: LED_PINS.amarillo, color: "#ffd23f" },
  { id: "verde", pin: LED_PINS.verde, color: "#3cc65a" },
];

export default function SimulatorPanel({ state, controles, manual, onButton, onLight }: Props) {
  const angle = -90 + (state.servo / 180) * 180; // 0° = izquierda, 180° = derecha
  return (
    <div className="tl-sim">
      <svg viewBox="0 0 360 200" role="img" aria-label="Simulador de Talos" className="tl-sim__svg">
        <rect x="4" y="4" width="352" height="192" rx="14" fill="#1d3a33" stroke="#0e1f1b" strokeWidth="3" />
        {LEDS.map((l, i) => {
          const on = state.pins[l.pin] === 1;
          const cx = 50 + i * 60;
          return (
            <g key={l.id} data-led={l.id} data-on={on ? "1" : "0"}>
              {on && <circle cx={cx} cy="60" r="26" fill={l.color} opacity="0.35" />}
              <circle cx={cx} cy="60" r="14" fill={on ? l.color : "#35403d"} stroke="#0e1f1b" strokeWidth="3" />
              <text x={cx} y="94" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cfe9dd">{`pin ${l.pin}`}</text>
            </g>
          );
        })}
        {/* buzzer */}
        <g data-buzzer={state.tone > 0 ? "1" : "0"}>
          <circle cx="250" cy="60" r="16" fill="#222" stroke="#0e1f1b" strokeWidth="3" />
          <circle cx="250" cy="60" r="4" fill="#555" />
          {state.tone > 0 && (
            <g fill="none" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round">
              <path d="M274 48 q8 12 0 24" />
              <path d="M282 42 q13 18 0 36" />
            </g>
          )}
          <text x="250" y="94" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cfe9dd">
            {state.tone > 0 ? `${state.tone} Hz` : "buzzer 8"}
          </text>
        </g>
        {/* botón */}
        <g data-boton={state.button ? "1" : "0"}>
          <rect x="30" y="118" width="40" height="40" rx="8" fill="#2a2f2e" stroke="#0e1f1b" strokeWidth="3" />
          <circle cx="50" cy="138" r={state.button ? 10 : 13} fill={state.button ? "#e0b13a" : "#c93a2a"} />
          <text x="50" y="176" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cfe9dd">botón 2</text>
        </g>
        {/* sensor de luz */}
        <g data-luz={Math.round(state.light)}>
          <circle cx="130" cy="138" r="18" fill="#caa23a" stroke="#0e1f1b" strokeWidth="3" opacity={0.35 + (state.light / 1023) * 0.65} />
          <path d="M120 138 q5 -8 10 0 t10 0" fill="none" stroke="#0e1f1b" strokeWidth="2.5" />
          <text x="130" y="176" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cfe9dd">{`A0 = ${Math.round(state.light)}`}</text>
        </g>
        {/* servo */}
        <g data-servo={state.servo}>
          <rect x="226" y="120" width="70" height="40" rx="6" fill="#335" stroke="#0e1f1b" strokeWidth="3" />
          <g transform={`translate(261 130) rotate(${angle})`}>
            <rect x="-4" y="-46" width="8" height="46" rx="4" fill="#ffd23f" stroke="#0e1f1b" strokeWidth="2" />
          </g>
          <circle cx="261" cy="130" r="6" fill="#ddd" stroke="#0e1f1b" strokeWidth="2" />
          <text x="261" y="176" textAnchor="middle" fontSize="10" fontWeight="800" fill="#cfe9dd">{`servo 6 · ${state.servo}°`}</text>
        </g>
      </svg>
      {(controles.boton || controles.luz) && (
        <div className="tl-sim__controles">
          {controles.boton && (
            <button
              type="button"
              className="tl-btn tl-btn--claro"
              disabled={!manual}
              onPointerDown={() => onButton(true)}
              onPointerUp={() => onButton(false)}
              onPointerLeave={() => state.button && onButton(false)}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && onButton(true)}
              onKeyUp={(e) => (e.key === " " || e.key === "Enter") && onButton(false)}
            >
              {TALOS.ui.boton}
            </button>
          )}
          {controles.luz && (
            <label className="tl-sim__luz">
              <span>
                {TALOS.ui.luz}: {TALOS.ui.luzOscuro} ◂ {Math.round(state.light)} ▸ {TALOS.ui.luzClaro}
              </span>
              <input type="range" min={0} max={1023} value={Math.round(state.light)} disabled={!manual} onChange={(e) => onLight(Number(e.target.value))} />
            </label>
          )}
        </div>
      )}
    </div>
  );
}

// Línea de tiempo del último intento: una franja por LED, buzzer y servo.
export function Timeline({ events, end }: { events: SimEvent[]; end: number }) {
  const W = 300;
  const x = (t: number) => (Math.min(t, end) / Math.max(end, 1)) * W;
  const lanes = [
    ...LEDS.map((l) => ({ label: l.id, color: l.color, iv: highIntervals(events, l.pin, end) })),
    {
      label: "buzzer",
      color: "#c58bff",
      iv: events.filter((e): e is Extract<SimEvent, { type: "tone" }> => e.type === "tone").map((e) => ({ start: e.t, end: e.t + e.ms })),
    },
  ];
  return (
    <svg viewBox={`0 0 ${W + 60} ${lanes.length * 18 + 8}`} className="tl-timeline" role="img" aria-label={TALOS.ui.lineaTiempo}>
      {lanes.map((l, i) => (
        <g key={l.label} transform={`translate(0 ${4 + i * 18})`}>
          <text x="0" y="11" fontSize="9" fontWeight="800" fill="#e8d8c8">{l.label}</text>
          <rect x="54" y="2" width={W} height="12" rx="3" fill="#2b1a14" />
          {l.iv.map((v, k) => (
            <rect key={k} x={54 + x(v.start)} y="2" width={Math.max(2, x(v.end) - x(v.start))} height="12" rx="3" fill={l.color} />
          ))}
        </g>
      ))}
    </svg>
  );
}
