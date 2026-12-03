"use client";

import { useState } from "react";
import { CIERRE } from "@/lib/agora/content/arbolito";
import { useLevelClock } from "@/lib/agora/course/use-level-clock";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import LevelFrame from "./LevelFrame";
import { LuceroBubble } from "./ui";

// Cierre: reflexión escrita. Lo que se escribe NO se guarda ni se manda a
// ningún lado (vive solo en este estado de la pantalla).
export default function Cierre({ levelNumber, onDone, onExit }: { levelNumber: number; onDone: (o: LevelOutcome) => void; onExit: () => void }) {
  const clock = useLevelClock();
  const [elegidas, setElegidas] = useState<Set<number>>(new Set());
  const [idea, setIdea] = useState("");
  const otra = CIERRE.opciones.length - 1;
  const listo = elegidas.size > 0 && (!elegidas.has(otra) || idea.trim().length > 2 || elegidas.size > 1);

  function alternar(i: number) {
    setElegidas((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  }

  return (
    <LevelFrame levelNumber={levelNumber} title={CIERRE.titulo} meta={CIERRE.meta} minutesLeft={5} seconds={clock.seconds} onExit={onExit}>
      <div className="ar-cierre">
        <div className="ar-panel">
          <p className="ar-panel__titulo">{CIERRE.pregunta}</p>
          <p className="ar-panel__texto">{CIERRE.elige}</p>
          <div className="ar-opciones">
            {CIERRE.opciones.map((o, i) => (
              <button key={o} type="button" role="checkbox" aria-checked={elegidas.has(i)} className={`ar-opcion ${elegidas.has(i) ? "ar-opcion--bien" : ""}`} onClick={() => alternar(i)}>
                {elegidas.has(i) ? "✓ " : ""}
                {o}
              </button>
            ))}
          </div>
          <textarea className="ar-idea" value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={CIERRE.ideaPlaceholder} rows={3} maxLength={300} aria-label={CIERRE.ideaPlaceholder} />
        </div>
        <div className="ar-panel">
          <p className="ar-panel__titulo">{CIERRE.reflexionTitulo}</p>
          <ul className="ar-lista">
            {CIERRE.reflexiones.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="ar-panel__texto ar-panel__texto--fuerte">🔒 {CIERRE.privacidad}</p>
          <a className="ar-btn ar-btn--chico ar-btn--claro" href={CIERRE.teachableUrl} target="_blank" rel="noopener noreferrer">
            {CIERRE.teachable} ↗
          </a>
        </div>
      </div>
      <div className="ar-nivel__abajo">
        <LuceroBubble>{CIERRE.intro}</LuceroBubble>
        <button type="button" className="ar-btn ar-btn--verde ar-btn--grande" disabled={!listo} onClick={() => onDone({ stars: 3, hintsUsed: 0, elapsedSeconds: clock.elapsed() })}>
          {CIERRE.continuar}
        </button>
      </div>
    </LevelFrame>
  );
}
