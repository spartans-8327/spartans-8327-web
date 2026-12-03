"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Escala visualmente un bloque de ancho fijo (`designWidth`) para que quepa
 * en un contenedor más angosto (celular), sin reacomodar su contenido — para
 * cosas como el certificado, que debe verse igual chico que grande. Nunca
 * agranda más allá de 100% (scale tope en 1).
 *
 * Usa un callback ref (no useRef + useEffect) para medir el nodo justo
 * cuando React lo monta — con un ref normal, el `useEffect` puede correr
 * antes de que el ref quede asignado en algunos árboles con Suspense
 * (como esta página, que usa `use(params)`), dejando `containerRef.current`
 * en null para siempre.
 */
export function useScaleToFit(designWidth: number) {
  const [scale, setScale] = useState(1);
  const observerRef = useRef<ResizeObserver | null>(null);

  const containerRef = useCallback(
    (el: HTMLDivElement | null) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (!el) return;

      const update = (width: number) => {
        if (width > 0) setScale(Math.min(1, width / designWidth));
      };

      update(el.getBoundingClientRect().width);
      const ro = new ResizeObserver((entries) => update(entries[0].contentRect.width));
      ro.observe(el);
      observerRef.current = ro;
    },
    [designWidth]
  );

  return { containerRef, scale };
}
