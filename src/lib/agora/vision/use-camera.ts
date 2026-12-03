"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraState = "apagada" | "pidiendo" | "lista" | "denegada" | "sin-camara";

// Enciende la cámara del navegador (getUserMedia). El video se muestra en un
// <video> local y NUNCA se graba ni se manda a ningún lado. Al desmontar (o al
// llamar stop) se apagan todas las pistas, así la luz de la cámara se apaga.
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>("apagada");

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setState("apagada");
  }, []);

  const start = useCallback(async (): Promise<CameraState> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setState("sin-camara");
      return "sin-camara" as CameraState;
    }
    setState("pidiendo");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play().catch(() => undefined);
      }
      setState("lista");
      return "lista" as CameraState;
    } catch (err) {
      const name = (err as DOMException)?.name;
      const next: CameraState = name === "NotFoundError" || name === "OverconstrainedError" ? "sin-camara" : "denegada";
      setState(next);
      return next;
    }
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const setVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
  }, []);
  const getVideo = useCallback(() => videoRef.current, []);

  return { setVideo, getVideo, state, start, stop };
}
