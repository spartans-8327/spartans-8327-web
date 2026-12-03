"use client";

import { useTranslations } from "next-intl";
import { SIGNALS, signalName } from "@/lib/agora/content/arbolito";
import type { SignalId } from "@/lib/agora/vision/frames";
import { SignalIcon } from "./ui";
import type { CaptureMode } from "./session";

type Props = {
  id: SignalId;
  mode: CaptureMode;
  count: number;
  min: number;
  recording: boolean;
  disabled?: boolean;
  onStart: () => void;
  onStop: () => void;
};

// Carta de una clase (diseño ArbolitoNivel): ícono, nombre, qué hace en el
// árbol, cuántas fotos lleva y el botón «Grabar» (mantenerlo apretado).
export default function ClassCard({ id, mode, count, min, recording, disabled, onStart, onStop }: Props) {
  const t = useTranslations("agora.arbolito");
  const def = SIGNALS[id];
  const bg = id === "estrella" ? "#ffd23f" : id === "esfera" ? "#33e1ff" : id === "campana" ? "#ff8ab0" : "#c9d2ea";
  const falta = count < min;
  return (
    <div className={`ar-clase ${falta ? "ar-clase--falta" : ""}`}>
      <div className="ar-clase__cabeza" style={{ background: bg }}>
        <SignalIcon id={id} mode={mode} />
      </div>
      <div className="ar-clase__cuerpo">
        <span className="ar-clase__nombre">{signalName(id, mode)}</span>
        <span className="ar-clase__accion">{def.accionTexto}</span>
        <span className={`ar-clase__fotos ${falta ? "ar-clase__fotos--falta" : ""}`}>{t("fotos", { n: count })}</span>
        <button
          type="button"
          className={`ar-grabar ${recording ? "ar-grabar--activo" : ""}`}
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            onStart();
          }}
          onPointerUp={onStop}
          onPointerLeave={onStop}
          onPointerCancel={onStop}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              onStart();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") onStop();
          }}
          aria-label={`${t("grabar")} ${signalName(id, mode)}`}
        >
          ● {recording ? t("grabando") : t("grabar")}
        </button>
        {mode === "camera" && <span className="ar-clase__ayuda">{def.camAyuda}</span>}
      </div>
    </div>
  );
}
