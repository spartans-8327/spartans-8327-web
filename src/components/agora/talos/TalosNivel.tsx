"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLevelClock } from "@/lib/agora/course/use-level-clock";
import { TALOS } from "@/lib/agora/content/talos";
import { LEVELS, starsFor, type CheckResult, type TalosLevelId } from "@/lib/agora/talos/levels";
import { countBlocks, generateCpp, type ProgramJson } from "@/lib/agora/talos/program";
import { Simulator, type SimEvent, type SimState } from "@/lib/agora/talos/simulator";
import { setBuzzer, unlockAudio } from "@/lib/agora/talos/audio";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import BlocklyEditor from "./BlocklyEditor";
import SimulatorPanel, { Timeline } from "./SimulatorPanel";
import CodeModal from "./CodeModal";

const IDLE: SimState = { pins: {}, button: false, light: 800, servo: 0, tone: 0, running: false, time: 0 };

type Props = {
  levelId: TalosLevelId;
  levelNumber: number;
  onDone: (o: LevelOutcome) => void;
  onExit: () => void;
};

export default function TalosNivel({ levelId, levelNumber, onDone, onExit }: Props) {
  const level = LEVELS[levelId];
  const clock = useLevelClock();
  const [program, setProgram] = useState<ProgramJson>({});
  const [sim, setSim] = useState<SimState>({ ...IDLE, light: level.controles.luz ? 800 : 800 });
  const [mode, setMode] = useState<"idle" | "check" | "manual">("idle");
  const [speed, setSpeed] = useState(1);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [lastRun, setLastRun] = useState<{ events: SimEvent[]; end: number } | null>(null);
  const [shownHints, setShownHints] = useState(0);
  const [code, setCode] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  const [passed, setPassed] = useState<{ stars: 1 | 2 | 3 } | null>(null);
  const simRef = useRef<Simulator | null>(null);
  const finalProgram = useRef<ProgramJson>({});

  const blocks = countBlocks(program);
  const toolbox = useMemo(() => level.toolbox, [level]);

  useEffect(() => {
    return () => {
      simRef.current?.stop();
      setBuzzer(0);
    };
  }, []);

  const onUpdate = useCallback((s: SimState) => {
    setSim(s);
    setBuzzer(s.tone);
  }, []);

  useEffect(() => {
    if (mode !== "check") return;
    const id = window.setInterval(() => setPct(Math.min(100, Math.round(((simRef.current?.time ?? 0) / level.durationMs) * 100))), 100);
    return () => window.clearInterval(id);
  }, [mode, level.durationMs]);

  function stop() {
    simRef.current?.stop();
  }

  async function run(kind: "check" | "manual") {
    if (blocks === 0) {
      setResult({ ok: false, items: [{ ok: false, text: TALOS.ui.sinBloques }] });
      return;
    }
    unlockAudio();
    stop();
    setResult(null);
    setPassed(null);
    setMode(kind);
    setPct(0);
    const s = new Simulator();
    simRef.current = s;
    const snapshot = program;
    const out = await s.run({
      program: snapshot,
      inputs: kind === "check" ? level.inputs : [],
      durationMs: kind === "check" ? level.durationMs : 120000,
      speed,
      onUpdate,
    });
    if (simRef.current !== s) return; // se lanzó otra prueba
    setBuzzer(0);
    setMode("idle");
    if (kind === "check") {
      const r = level.check(out.events, out.endTime, snapshot);
      const err = out.error ? { ok: false, items: [{ ok: false, text: "Tu programa hace demasiadas cosas a la vez. Agrega un «esperar» en tus bucles." }] } : r;
      setResult(err);
      setLastRun({ events: out.events, end: out.endTime });
      if (err.ok) {
        finalProgram.current = snapshot;
        if (levelId === "jefe") {
          // El Cierre muestra este código. Va en su propia clave, sin tocar AgoraProgress.
          try {
            localStorage.setItem("agora.talos.programaJefe", generateCpp(snapshot));
          } catch {
            /* sin almacenamiento */
          }
        }
        setPassed({ stars: starsFor(level, snapshot, shownHints) });
      }
    }
  }

  function hint() {
    if (shownHints >= level.pistas.length) return;
    clock.useHint();
    setShownHints((n) => n + 1);
  }

  const cpp = () => setCode(generateCpp(program));

  return (
    <div className="agora__pantalla tl-nivel">
      <header className="tl-nivel__cabeza">
        <button type="button" className="tl-salir" onClick={onExit} aria-label={TALOS.ui.volverMapa}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2b1a14" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="tl-nivel__titulo">
          <span>{TALOS.ui.nivel(levelNumber, 7)}</span>
          <h1>{level.titulo}</h1>
        </div>
        <div className="tl-nivel__meta">
          <span>{TALOS.ui.meta}</span>
          <strong>{level.meta}</strong>
        </div>
      </header>

      <div className="tl-nivel__cuerpo">
        <section className="tl-col tl-col--mision" aria-label={TALOS.ui.mision}>
          <div className="tl-hefesto">
            <Image src="/agora/personajes/hefesto.svg" alt="" width={72} height={72} />
            <p>{level.hefesto}</p>
          </div>
          <p className="tl-historia">{level.historia}</p>
          <h2 className="tl-sub">{TALOS.ui.mision}</h2>
          <ul className="tl-checks" data-testid="misiones">
            {level.mision.map((m, i) => {
              const item = result?.items[i];
              const state = !item ? "idle" : item.ok ? "ok" : "no";
              return (
                <li key={m} className={`tl-check tl-check--${state}`}>
                  <span aria-hidden="true">{state === "ok" ? "✓" : state === "no" ? "✗" : "○"}</span> {m}
                </li>
              );
            })}
          </ul>
          {shownHints > 0 && (
            <ul className="tl-pistas">
              {level.pistas.slice(0, shownHints).map((p) => (
                <li key={p}>💡 {p}</li>
              ))}
            </ul>
          )}
          {result && !result.ok && <p className="tl-aviso" role="status">{result.hint ?? TALOS.ui.reintenta}</p>}
        </section>

        <section className="tl-col tl-col--editor">
          <BlocklyEditor key={levelId} toolbox={toolbox} withVariable={level.variables} onChange={setProgram} label="Editor de bloques" />
          <div className="tl-barra">
            <span className="tl-contador" data-testid="contador">{TALOS.ui.bloques(blocks)}</span>
            <button type="button" className="tl-btn tl-btn--claro" onClick={hint} disabled={shownHints >= level.pistas.length}>
              {TALOS.ui.pista} <small>{TALOS.ui.pistaCosto}</small>
            </button>
            <button type="button" className="tl-btn tl-btn--claro" onClick={cpp}>
              {TALOS.ui.verCodigo}
            </button>
          </div>
        </section>

        <section className="tl-col tl-col--sim">
          <SimulatorPanel
            state={sim}
            controles={level.controles}
            manual={mode === "manual"}
            onButton={(d) => simRef.current?.setInput({ button: d })}
            onLight={(v) => simRef.current?.setInput({ light: v })}
          />
          <div className="tl-barra">
            {mode === "idle" ? (
              <>
                <button type="button" className="tl-btn tl-btn--verde" onClick={() => run("check")} data-testid="probar">
                  {TALOS.ui.probar}
                </button>
                {(level.controles.boton || level.controles.luz) && (
                  <button type="button" className="tl-btn tl-btn--claro" onClick={() => run("manual")}>
                    ▷ A mano
                  </button>
                )}
              </>
            ) : (
              <>
                <button type="button" className="tl-btn tl-btn--rojo" onClick={stop}>
                  {TALOS.ui.detener}
                </button>
                {mode === "check" && (
                  <div className="tl-progreso" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Probando">
                    <span>Probando… {pct} %</span>
                    <div className="tl-progreso__barra"><div style={{ width: `${pct}%` }} /></div>
                  </div>
                )}
              </>
            )}
            <label className="tl-vel">
              {TALOS.ui.velocidad}
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} disabled={mode !== "idle"}>
                <option value={1}>×1</option>
                <option value={2}>×2</option>
                <option value={4}>×4</option>
              </select>
            </label>
          </div>
          {lastRun && mode === "idle" && <Timeline events={lastRun.events} end={lastRun.end} />}
          {passed && (
            <div className="tl-exito" role="status" data-testid="exito">
              <strong>{TALOS.ui.cumplida}</strong>
              <p>{level.exito}</p>
              <button
                type="button"
                className="tl-btn tl-btn--verde"
                data-testid="continuar"
                onClick={() => onDone({ stars: passed.stars, hintsUsed: shownHints, elapsedSeconds: clock.elapsed() })}
              >
                {TALOS.ui.siguiente} →
              </button>
            </div>
          )}
        </section>
      </div>
      {code !== null && <CodeModal code={code} onClose={() => setCode(null)} />}
    </div>
  );
}
