"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { COURSES } from "@/lib/agora/catalog";
import { CASO } from "@/lib/agora/content/caso";
import LevelFinish, { type LevelOutcome } from "@/components/agora/course/LevelFinish";
import Portada from "./Portada";
import Tablero from "./Tablero";
import Terminal from "./Terminal";
import Acusacion from "./Acusacion";
import "./caso.css";

type View =
  | { kind: "portada" }
  | { kind: "tablero" }
  | { kind: "nivel"; id: string; attempt: number }
  | { kind: "fin"; id: string; outcome: LevelOutcome; attempt: number };

const LEVELS = COURSES.caso.levels;

export default function CasoCourse() {
  const router = useRouter();
  const [view, setView] = useState<View>({ kind: "portada" });
  const goTablero = () => setView({ kind: "tablero" });
  const number = (id: string) => LEVELS.findIndex((l) => l.id === id);

  return (
    <div className="cs">
      {view.kind === "portada" && <Portada onPlay={goTablero} />}
      {view.kind === "tablero" && <Tablero onBack={() => setView({ kind: "portada" })} onSelect={(id) => setView({ kind: "nivel", id, attempt: 0 })} />}
      {view.kind === "nivel" &&
        (() => {
          const done = (outcome: LevelOutcome) => setView({ kind: "fin", id: view.id, outcome, attempt: view.attempt });
          return view.id === "acusacion" ? (
            <Acusacion key={view.attempt} onDone={done} onExit={goTablero} />
          ) : (
            <Terminal key={`${view.id}-${view.attempt}`} levelId={view.id} levelNumber={number(view.id)} onDone={done} onExit={goTablero} />
          );
        })()}
      {view.kind === "fin" &&
        (() => {
          const isLast = view.id === "acusacion";
          const isBonus = view.id === "bonus";
          const next = LEVELS[number(view.id) + 1];
          return (
            <LevelFinish
              key={`${view.id}-${view.attempt}`}
              courseId="caso"
              levelId={view.id}
              levelLabel={CASO.tablero.pistaNombre[view.id]}
              outcome={view.outcome}
              nextLabel={isLast || isBonus ? CASO.victoria.verCertificado : undefined}
              onNextLevel={
                isLast || isBonus
                  ? () => router.push("/agora/certificado/caso")
                  : next && next.required !== false
                    ? () => setView({ kind: "nivel", id: next.id, attempt: 0 })
                    : undefined
              }
              extraLabel={isLast ? CASO.victoria.irBonus : undefined}
              onExtra={isLast ? () => setView({ kind: "nivel", id: "bonus", attempt: 0 }) : undefined}
              onRetry={() => setView({ kind: "nivel", id: view.id, attempt: view.attempt + 1 })}
            />
          );
        })()}
      {view.kind === "fin" && (
        <button type="button" className="cs-tablero-link" onClick={goTablero}>{CASO.victoria.verTablero}</button>
      )}
    </div>
  );
}
