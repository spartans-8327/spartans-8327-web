"use client";

import { TALOS } from "@/lib/agora/content/talos";
import { useLevelClock } from "@/lib/agora/course/use-level-clock";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";

const C = TALOS.cierre;

export default function Cierre({ onDone, onExit }: { onDone: (o: LevelOutcome) => void; onExit: () => void }) {
  const clock = useLevelClock();
  return (
    <div className="agora__pantalla tl-nivel tl-prologo">
      <header className="tl-nivel__cabeza">
        <button type="button" className="tl-salir" onClick={onExit} aria-label={TALOS.ui.volverMapa}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2b1a14" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="tl-nivel__titulo">
          <span>Cierre</span>
          <h1>{C.titulo}</h1>
        </div>
        <div className="tl-nivel__meta">
          <span>{TALOS.ui.meta}</span>
          <strong>{C.meta}</strong>
        </div>
      </header>
      <div className="tl-prologo__cuerpo">
        <section className="tl-panel">
          <p>{C.texto}</p>
          <pre className="tl-codigo" tabIndex={0}>{C.codigo}</pre>
        </section>
        <section className="tl-panel">
          <p>{C.consejo}</p>
          <div className="tl-enlaces">
            <a className="tl-btn tl-btn--claro" href={C.tinkercadUrl} target="_blank" rel="noopener noreferrer">{C.tinkercad} ↗</a>
            <a className="tl-btn tl-btn--claro" href={C.ideUrl} target="_blank" rel="noopener noreferrer">{C.ide} ↗</a>
          </div>
          <p className="tl-historia">{C.kit}</p>
          <button type="button" className="tl-btn tl-btn--verde" data-testid="continuar" onClick={() => onDone({ stars: 3, hintsUsed: 0, elapsedSeconds: clock.elapsed() })}>
            {C.terminar} →
          </button>
        </section>
      </div>
    </div>
  );
}
