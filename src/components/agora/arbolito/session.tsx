"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadVisionEngine, type VisionEngine } from "@/lib/agora/vision/engine";
import { Trainer } from "@/lib/agora/vision/trainer";
import { useCamera, type CameraState } from "@/lib/agora/vision/use-camera";

export type CaptureMode = "camera" | "nocam";
export type EngineStatus = "idle" | "tf" | "modelo" | "listo" | "error";

type Session = {
  mode: CaptureMode;
  setMode: (m: CaptureMode) => void;
  engine: VisionEngine | null;
  engineStatus: EngineStatus;
  loadEngine: () => void;
  trainer: Trainer | null;
  /** Umbral de confianza compartido por los niveles 2 a jefe (0 a 1). */
  threshold: number;
  setThreshold: (n: number) => void;
  camera: ReturnType<typeof useCamera>;
  cameraState: CameraState;
};

const Ctx = createContext<Session | null>(null);

// Sesión del curso del arbolito: modo (cámara / sin cámara), el motor de
// visión (se carga una sola vez) y el entrenador con las fotos. Vive solo
// mientras la página está abierta — nada se guarda en disco ni se sube.
export function ArbolitoSessionProvider({ initialMode, children }: { initialMode: CaptureMode; children: ReactNode }) {
  const [mode, setMode] = useState<CaptureMode>(initialMode);
  const [engine, setEngine] = useState<VisionEngine | null>(null);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>("idle");
  const [threshold, setThreshold] = useState(0.75);
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const loadingRef = useRef(false);
  const camera = useCamera();

  const loadEngine = useCallback(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setEngineStatus("tf");
    loadVisionEngine((s) => setEngineStatus(s))
      .then((e) => {
        setTrainer(new Trainer(e));
        setEngine(e);
        setEngineStatus("listo");
      })
      .catch(() => {
        loadingRef.current = false;
        setEngineStatus("error");
      });
  }, []);

  useEffect(() => {
    return () => camera.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al salir del curso
  }, []);

  const value = useMemo<Session>(
    () => ({
      mode,
      setMode,
      engine,
      engineStatus,
      loadEngine,
      trainer,
      threshold,
      setThreshold,
      camera,
      cameraState: camera.state,
    }),
    [mode, engine, engineStatus, loadEngine, trainer, threshold, camera]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useArbolito() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useArbolito debe usarse dentro de <ArbolitoSessionProvider>");
  return v;
}
