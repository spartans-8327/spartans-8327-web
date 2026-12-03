"use client";

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import type { Prediction } from "@/lib/agora/vision/trainer";
import { makeCardCanvas, randomSeed, type CardStyle, type SignalId } from "@/lib/agora/vision/frames";
import type { FrameSource } from "@/lib/agora/vision/engine";
import { useArbolito } from "./session";
import type { FrameGetter } from "./LiveView";

const MAX_POR_CLASE = 80;

// Todo lo que necesita una "estación de entrenamiento" (niveles 1 a jefe):
// grabar ejemplos (con cámara o con dibujos), entrenar el KNN y predecir en
// vivo. Los componentes de cada nivel solo deciden la meta.
export function useStation(frameRef: MutableRefObject<FrameGetter | null>, onPrediction?: (p: Prediction) => void) {
  const { engine, trainer, mode } = useArbolito();
  const [counts, setCounts] = useState<Record<string, number>>(() => trainer?.counts() ?? {});
  const [tagCounts, setTagCounts] = useState<Record<string, number>>(() => trainer?.tagCounts() ?? {});
  const [recording, setRecording] = useState<SignalId | null>(null);
  const [trained, setTrained] = useState<boolean>(() => trainer?.isTrained ?? false);
  const [training, setTraining] = useState(false);
  const [testing, setTesting] = useState(false);
  const [pred, setPred] = useState<Prediction | null>(null);
  const busy = useRef(false);
  const handlerRef = useRef(onPrediction);
  useEffect(() => {
    handlerRef.current = onPrediction;
  });

  const refreshCounts = useCallback(() => {
    if (!trainer) return;
    setCounts(trainer.counts());
    setTagCounts(trainer.tagCounts());
  }, [trainer]);

  /** Obtiene UN cuadro para la clase indicada (cámara o dibujo propio). */
  const grabFrame = useCallback(
    (label: SignalId, style: CardStyle): FrameSource | null => {
      if (mode === "camera") return frameRef.current?.() ?? null;
      return makeCardCanvas(label, randomSeed(), style);
    },
    [mode, frameRef]
  );

  const captureOne = useCallback(
    async (label: SignalId, opts?: { tag?: string; style?: CardStyle }) => {
      if (!engine || !trainer || busy.current) return false;
      if ((trainer.counts()[label] ?? 0) >= MAX_POR_CLASE) return false;
      const frame = grabFrame(label, opts?.style ?? "dia");
      if (!frame) return false;
      busy.current = true;
      try {
        const vec = await engine.embed(frame);
        trainer.add(label, vec, opts?.tag);
        refreshCounts();
        setTrained(false);
        return true;
      } finally {
        busy.current = false;
      }
    },
    [engine, trainer, grabFrame, refreshCounts]
  );

  // Mantener apretado «Grabar»: ~7 fotos por segundo.
  const holdTimer = useRef<number | null>(null);
  const stopRecording = useCallback(() => {
    if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
    holdTimer.current = null;
    setRecording(null);
  }, []);
  const startRecording = useCallback(
    (label: SignalId, opts?: { tag?: string; style?: CardStyle }) => {
      if (holdTimer.current !== null) return;
      setRecording(label);
      void captureOne(label, opts);
      holdTimer.current = window.setInterval(() => void captureOne(label, opts), 140);
    },
    [captureOne]
  );
  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
  }, []);

  const train = useCallback(
    async (labels?: SignalId[]) => {
      if (!trainer) return;
      setTraining(true);
      setPred(null);
      await Promise.all([trainer.train(labels), new Promise((r) => window.setTimeout(r, 1100))]);
      setTraining(false);
      setTrained(true);
      setTesting(true);
    },
    [trainer]
  );

  /** Predice un cuadro cualquiera (para exámenes y conjuntos de prueba). */
  const predictFrame = useCallback(
    async (frame: FrameSource): Promise<Prediction | null> => {
      if (!engine || !trainer) return null;
      const vec = await engine.embed(frame);
      return trainer.predict(vec);
    },
    [engine, trainer]
  );

  // Predicción en vivo (cada ~200 ms) mientras se prueba.
  useEffect(() => {
    if (!testing || !trained || !engine || !trainer) return;
    let cancelled = false;
    let running = false;
    const id = window.setInterval(async () => {
      if (running || cancelled) return;
      const frame = frameRef.current?.();
      if (!frame) return;
      running = true;
      try {
        const p = await predictFrame(frame);
        if (!cancelled && p) {
          setPred(p);
          handlerRef.current?.(p);
        }
      } finally {
        running = false;
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [testing, trained, engine, trainer, frameRef, predictFrame]);

  const resetModel = useCallback(() => {
    trainer?.clearAll();
    refreshCounts();
    setTrained(false);
    setTesting(false);
    setPred(null);
  }, [trainer, refreshCounts]);

  return { counts, tagCounts, recording, trained, training, testing, setTesting, pred, setPred, startRecording, stopRecording, captureOne, train, predictFrame, resetModel, refreshCounts, setTrained };
}
