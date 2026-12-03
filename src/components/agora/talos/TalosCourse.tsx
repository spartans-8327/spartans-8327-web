"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { COURSES } from "@/lib/agora/catalog";
import { TALOS } from "@/lib/agora/content/talos";
import type { TalosLevelId } from "@/lib/agora/talos/levels";
import CourseMap from "@/components/agora/course/CourseMap";
import LevelFinish, { type LevelOutcome } from "@/components/agora/course/LevelFinish";
import Portada from "./Portada";
import Prologo from "./Prologo";
import TalosNivel from "./TalosNivel";
import Cierre from "./Cierre";
import "./talos.css";

type View =
  | { kind: "portada" }
  | { kind: "mapa" }
  | { kind: "nivel"; id: string; attempt: number }
  | { kind: "fin"; id: string; outcome: LevelOutcome; attempt: number };

const LEVELS = COURSES.talos.levels;
const NAMES: Record<string, string> = {
  prologo: "Prólogo", ojo: "El ojo", latido: "El latido", senales: "Las señales", tacto: "El tacto",
  voz: "La voz", vista: "La vista", jefe: "Jefe final", cierre: "Cierre",
};

export default function TalosCourse() {
  const t = useTranslations("agora.arbolito");
  const router = useRouter();
  const [view, setView] = useState<View>({ kind: "portada" });
  const pantalla = view.kind === "nivel" || view.kind === "fin" ? `${view.kind}-${view.id}-${view.attempt}` : view.kind;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pantalla]);
  const levelNumber = (id: string) => LEVELS.findIndex((l) => l.id === id);
  const goMap = () => setView({ kind: "mapa" });
  const label = (id: string) => (id === "prologo" ? TALOS.ui.prologo : `${NAMES[id]}`);

  function renderLevel(id: string, attempt: number) {
    const done = (outcome: LevelOutcome) => setView({ kind: "fin", id, outcome, attempt });
    if (id === "prologo") return <Prologo key={attempt} onDone={done} onExit={goMap} />;
    if (id === "cierre") return <Cierre key={attempt} onDone={done} onExit={goMap} />;
    return <TalosNivel key={`${id}-${attempt}`} levelId={id as TalosLevelId} levelNumber={levelNumber(id)} onDone={done} onExit={goMap} />;
  }

  return (
    <div className="tl">
      {view.kind === "portada" && <Portada onPlay={goMap} />}
      {view.kind === "mapa" && (
        <CourseMap courseId="talos" tema="tl" titulo={TALOS.nombre} nombre={(id) => NAMES[id]} onBack={() => setView({ kind: "portada" })} onSelect={(id) => setView({ kind: "nivel", id, attempt: 0 })} />
      )}
      {view.kind === "nivel" && renderLevel(view.id, view.attempt)}
      {view.kind === "fin" &&
        (() => {
          const next = LEVELS[levelNumber(view.id) + 1];
          const isCierre = view.id === "cierre";
          return (
            <LevelFinish
              key={`${view.id}-${view.attempt}`}
              courseId="talos"
              levelId={view.id}
              levelLabel={label(view.id)}
              outcome={view.outcome}
              nextLabel={isCierre ? t("verCertificado") : undefined}
              onNextLevel={isCierre ? () => router.push("/agora/certificado/talos") : next ? () => setView({ kind: "nivel", id: next.id, attempt: 0 }) : undefined}
              onRetry={() => setView({ kind: "nivel", id: view.id, attempt: view.attempt + 1 })}
            />
          );
        })()}
      {view.kind === "fin" && (
        <button type="button" className="tl-mapa-link" onClick={goMap}>
          {TALOS.ui.verMapa}
        </button>
      )}
    </div>
  );
}
