"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Cronómetro + contador de pistas de UN intento de nivel. Todos los cursos lo
 * usan para saber cuánto tardó la persona y cuántas pistas pidió (cada pista
 * resta 10 XP, ver HINT_XP_COST en catalog.ts).
 */
export function useLevelClock() {
  const startRef = useRef<number>(0);
  const [hints, setHints] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    startRef.current = Date.now();
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const useHint = useCallback(() => setHints((h) => h + 1), []);
  const elapsed = useCallback(() => Math.max(1, Math.round((Date.now() - startRef.current) / 1000)), []);

  return { seconds, hints, useHint, elapsed };
}

/** Estrellas por pistas: sin pistas 3★, una pista 2★, dos o más 1★. */
export function starsFromHints(hints: number): 1 | 2 | 3 {
  return hints <= 0 ? 3 : hints === 1 ? 2 : 1;
}
