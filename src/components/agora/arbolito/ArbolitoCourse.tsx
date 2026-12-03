"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { COURSES } from "@/lib/agora/catalog";
import type { StationLevelId } from "@/lib/agora/content/arbolito";
import CourseMap from "@/components/agora/course/CourseMap";
import LevelFinish, { type LevelOutcome } from "@/components/agora/course/LevelFinish";
import { ArbolitoSessionProvider, type CaptureMode } from "./session";
import Portada from "./Portada";
import PrivacyGate from "./PrivacyGate";
import VisionGate from "./VisionGate";
import Prologo from "./Prologo";
import StationLevel from "./StationLevel";
import Cierre from "./Cierre";
import "./arbolito.css";

type View =
  | { kind: "portada" }
  | { kind: "aviso" }
  | { kind: "mapa" }
  | { kind: "nivel"; id: string; attempt: number }
  | { kind: "fin"; id: string; outcome: LevelOutcome; attempt: number };

const LEVELS = COURSES.arbolito.levels;
const STATION_IDS = new Set<string>(["primeras-clases", "ensename-a-ver", "mas-luces", "modelo-se-equivoca", "sin-falsas-alarmas", "jefe", "bonus"]);

function levelNumber(id: string) {
  // prólogo = 0, niveles 1 a 5, jefe = 6, cierre = 7, bonus = 8
  return LEVELS.findIndex((l) => l.id === id);
}

export default function ArbolitoCourse() {
  const t = useTranslations("agora.arbolito");
  const tNiveles = useTranslations("agora.cursos.arbolito.niveles");
  const tCurso = useTranslations("agora.cursos.arbolito");
  const router = useRouter();
  const [view, setView] = useState<View>({ kind: "portada" });
  const [chosen, setChosen] = useState<CaptureMode | null>(null);

  const nombre = (id: string) => tNiveles(id);
  const label = (id: string) => {
    const n = levelNumber(id);
    return n === 0 ? t("prologo") : id === "bonus" ? `${t("bonus")} · ${nombre(id)}` : `${t("nivelCorto", { n })} · ${nombre(id)}`;
  };

  const goMap = () => setView({ kind: "mapa" });

  function play() {
    setView(chosen ? { kind: "mapa" } : { kind: "aviso" });
  }

  function renderLevel(id: string, attempt: number) {
    const done = (outcome: LevelOutcome) => setView({ kind: "fin", id, outcome, attempt });
    if (id === "prologo") return <Prologo key={attempt} onDone={done} onExit={goMap} />;
    if (id === "cierre") return <Cierre key={attempt} levelNumber={levelNumber(id)} onDone={done} onExit={goMap} />;
    if (STATION_IDS.has(id)) {
      return (
        <VisionGate onBack={goMap}>
          <StationLevel key={attempt} levelId={id as StationLevelId} levelNumber={levelNumber(id)} onDone={done} onExit={goMap} />
        </VisionGate>
      );
    }
    return null;
  }

  return (
    <ArbolitoSessionProvider initialMode="nocam">
      <div className="ar">
        {view.kind === "portada" && <Portada onPlay={play} />}
        {view.kind === "aviso" && (
          <PrivacyGate
            onContinue={(m) => {
              setChosen(m);
              setView({ kind: "mapa" });
            }}
            onBack={() => setView({ kind: "portada" })}
          />
        )}
        {view.kind === "mapa" && (
          <CourseMap courseId="arbolito" tema="ar" titulo={tCurso("nombre")} nombre={nombre} onBack={() => setView({ kind: "portada" })} onSelect={(id) => setView({ kind: "nivel", id, attempt: 0 })} />
        )}
        {view.kind === "nivel" && renderLevel(view.id, view.attempt)}
        {view.kind === "fin" &&
          (() => {
            const idx = levelNumber(view.id);
            const next = LEVELS[idx + 1];
            const isCierre = view.id === "cierre";
            return (
              <LevelFinish
                key={`${view.id}-${view.attempt}`}
                courseId="arbolito"
                levelId={view.id}
                levelLabel={label(view.id)}
                outcome={view.outcome}
                nextLabel={isCierre ? t("verCertificado") : undefined}
                onNextLevel={
                  isCierre
                    ? () => router.push("/agora/certificado/arbolito")
                    : next && next.required !== false
                      ? () => setView({ kind: "nivel", id: next.id, attempt: 0 })
                      : undefined
                }
                onRetry={() => setView({ kind: "nivel", id: view.id, attempt: view.attempt + 1 })}
              />
            );
          })()}
        {view.kind === "fin" && (
          <button type="button" className="ar-mapa-link" onClick={goMap}>
            {t("verMapa")}
          </button>
        )}
      </div>
    </ArbolitoSessionProvider>
  );
}
