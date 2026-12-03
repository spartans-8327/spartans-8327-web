"use client";

import { useCallback, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { FrameSource } from "@/lib/agora/vision/engine";
import { drawCard, makeTray, type CardKind, type CardStyle, type TrayCard } from "@/lib/agora/vision/frames";
import { SIGNALS } from "@/lib/agora/content/arbolito";
import { useArbolito } from "./session";

export type FrameGetter = () => FrameSource | null;

function CardCanvas({ card, selected, onPick, label }: { card: TrayCard; selected: boolean; onPick: () => void; label: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) drawCard(ref.current, card.kind, card.seed, card.style);
  }, [card]);
  return (
    <button type="button" className={`ar-carta-mini ${selected ? "ar-carta-mini--sel" : ""}`} onClick={onPick} aria-label={label} aria-pressed={selected}>
      <canvas ref={ref} width={160} height={160} />
    </button>
  );
}

type Props = {
  frameRef: MutableRefObject<FrameGetter | null>;
  /** Modo sin cámara: qué dibujos hay en la bandeja de cartas. */
  trayKinds?: CardKind[];
  trayStyles?: CardStyle[];
  trayCount?: number;
  etiqueta?: ReactNode;
  etiquetaColor?: string;
};

// La "pantalla de cámara" del nivel. Con cámara: video en vivo (nunca se
// graba ni se sube). Sin cámara: una carta grande + bandeja de dibujos
// propios para tocar. En los dos casos entrega los cuadros al resto del
// nivel con frameRef.current().
export default function LiveView({ frameRef, trayKinds = ["estrella", "esfera", "campana", "nada"], trayStyles = ["dia"], trayCount = 8, etiqueta, etiquetaColor }: Props) {
  const t = useTranslations("agora.arbolito");
  const { mode, setMode, camera, cameraState } = useArbolito();
  const sceneRef = useRef<HTMLCanvasElement | null>(null);
  const videoEl = useRef<HTMLVideoElement | null>(null);
  const [selected, setSelected] = useState(0);

  // El <video> de esta pantalla se registra en la sesión para que la cámara lo use.
  useEffect(() => {
    camera.setVideo(videoEl.current);
    return () => camera.setVideo(null);
  });

  // Enciende la cámara al entrar y la apaga al salir del nivel.
  useEffect(() => {
    if (mode !== "camera") return;
    void camera.start();
    return () => camera.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start/stop son estables
  }, [mode]);

  const [tray, setTray] = useState<TrayCard[]>(() => makeTray(trayKinds, trayStyles, trayCount));
  const [shuffle, setShuffle] = useState(0);
  const reshuffle = () => {
    setTray(makeTray(trayKinds, trayStyles, trayCount));
    setShuffle((n) => n + 1);
    setSelected(0);
  };

  const card = tray[Math.min(selected, tray.length - 1)];
  useEffect(() => {
    if (mode === "nocam" && sceneRef.current && card) drawCard(sceneRef.current, card.kind, card.seed, card.style);
  }, [mode, card]);

  const getFrame = useCallback<FrameGetter>(() => {
    if (mode === "camera") {
      const v = camera.getVideo();
      return v && v.readyState >= 2 && v.videoWidth > 0 ? v : null;
    }
    return sceneRef.current;
  }, [mode, camera]);

  useEffect(() => {
    frameRef.current = getFrame;
    return () => {
      frameRef.current = null;
    };
  }, [frameRef, getFrame]);

  if (mode === "camera") {
    const problema = cameraState === "denegada" || cameraState === "sin-camara";
    return (
      <div className="ar-vista">
        <video ref={videoEl} className="ar-vista__video" playsInline muted aria-label={t("camaraEnVivo")} />
        {cameraState === "lista" && (
          <span className="ar-vista__vivo">
            <span /> {t("enVivo")}
          </span>
        )}
        {etiqueta && (
          <span className="ar-vista__etiqueta" style={{ background: etiquetaColor ?? "#7dff9a" }}>
            {etiqueta}
          </span>
        )}
        {cameraState === "pidiendo" && <p className="ar-vista__aviso">{t("camaraPidiendo")}</p>}
        {problema && (
          <div className="ar-vista__aviso">
            <p>{cameraState === "denegada" ? t("camaraDenegada") : t("camaraNoHay")}</p>
            <button type="button" className="ar-btn ar-btn--chico" onClick={() => setMode("nocam")}>
              {t("usarSinCamara")}
            </button>
            <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={() => void camera.start()}>
              {t("reintentar")}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="ar-vista ar-vista--nocam">
      <div className="ar-vista__escena">
        <canvas ref={sceneRef} width={160} height={160} aria-label={t("cartaEnPantalla")} />
        {etiqueta && (
          <span className="ar-vista__etiqueta" style={{ background: etiquetaColor ?? "#7dff9a" }}>
            {etiqueta}
          </span>
        )}
      </div>
      <div className="ar-bandeja">
        <p className="ar-bandeja__titulo">{t("bandeja")}</p>
        <div className="ar-bandeja__cartas">
          {tray.map((c, i) => (
            <CardCanvas key={`${shuffle}-${i}-${c.seed}`} card={c} selected={i === selected} onPick={() => setSelected(i)} label={`${t("carta")} ${c.kind === "raro" ? "cubo gris" : SIGNALS[c.kind].nocam}`} />
          ))}
        </div>
        <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={reshuffle}>
          {t("barajar")}
        </button>
      </div>
    </div>
  );
}
