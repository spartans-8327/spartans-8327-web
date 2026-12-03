"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { SIGNALS, STATION, signalName, type StationLevelId } from "@/lib/agora/content/arbolito";
import { makeCardCanvas, NEW_STYLES, randomSeed, type CardKind, type CardStyle, type SignalId } from "@/lib/agora/vision/frames";
import type { Prediction } from "@/lib/agora/vision/trainer";
import { starsFromHints, useLevelClock } from "@/lib/agora/course/use-level-clock";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import { useArbolito } from "./session";
import LiveView, { type FrameGetter } from "./LiveView";
import ClassCard from "./ClassCard";
import { ConfidenceBars, LuceroBubble, TreeScene, type TreeState } from "./ui";
import { useStation } from "./use-station";
import LevelFrame from "./LevelFrame";
import SerialPanel from "./SerialPanel";

type Props = {
  levelId: StationLevelId;
  levelNumber: number;
  onDone: (o: LevelOutcome) => void;
  onExit: () => void;
};

const VARIETY_TAGS_CAM = [
  { id: "otra-luz", label: "Otra luz", style: "dia" as CardStyle },
  { id: "otro-fondo", label: "Otro fondo", style: "dia" as CardStyle },
  { id: "otra-persona", label: "Otra persona", style: "dia" as CardStyle },
];
const VARIETY_TAGS_NOCAM = [
  { id: "fondo-noche", label: "Fondo noche", style: "noche" as CardStyle },
  { id: "fondo-rayas", label: "Fondo rayas", style: "rayas" as CardStyle },
  { id: "fondo-calido", label: "Fondo cálido", style: "calido" as CardStyle },
];

const SKIP_AFTER_SECONDS = 240;
const JEFE_SECONDS = 90;

export default function StationLevel({ levelId, levelNumber, onDone, onExit }: Props) {
  const t = useTranslations("agora.arbolito");
  const cfg = STATION[levelId];
  const { mode, threshold, setThreshold, trainer } = useArbolito();
  const frameRef = useRef<FrameGetter | null>(null);
  const handlerRef = useRef<(p: Prediction) => void>(() => undefined);
  const station = useStation(frameRef, (p) => handlerRef.current(p));
  const clock = useLevelClock();
  const { counts, tagCounts, recording, trained, training, testing, setTesting, pred } = station;

  const [msg, setMsg] = useState<string>(mode === "camera" ? cfg.intro : cfg.introNocam);
  const [hintIdx, setHintIdx] = useState(0);
  const [tree, setTree] = useState<TreeState>("off");
  const [triggered, setTriggered] = useState<Set<SignalId>>(new Set());
  const [litMs, setLitMs] = useState(0);
  const [solved, setSolved] = useState(false);
  const held = useRef<{ label: string | null; since: number }>({ label: null, since: 0 });
  const finished = useRef(false);

  const classes = cfg.classes;
  const enough = classes.every((c) => (counts[c] ?? 0) >= cfg.minPorClase);
  const multi = classes.length > 2;
  const holdMs = levelId === "ensename-a-ver" ? 1200 : 800;

  // ----- Nivel 4: variedad + examen sorpresa (sin cámara) -----
  const varietyTags = mode === "camera" ? VARIETY_TAGS_CAM : VARIETY_TAGS_NOCAM;
  const [tag, setTag] = useState<string>(varietyTags[0].id);
  const tagDef = varietyTags.find((v) => v.id === tag) ?? varietyTags[0];
  const tagsDone = varietyTags.filter((v) => (tagCounts[v.id] ?? 0) >= 8).length;
  const [exam, setExam] = useState<{ ok: number; total: number; porFondo: Partial<Record<CardStyle, [number, number]>> }[]>([]);
  const [examBusy, setExamBusy] = useState(false);

  const runExam = useCallback(async () => {
    setExamBusy(true);
    let ok = 0;
    const total = 12;
    const porFondo: Partial<Record<CardStyle, [number, number]>> = {};
    const realClasses: SignalId[] = ["estrella", "esfera", "campana", "nada"];
    for (let i = 0; i < total; i++) {
      const kind = realClasses[i % 4];
      const style = NEW_STYLES[Math.floor(i / 4) % NEW_STYLES.length];
      const frame = makeCardCanvas(kind, randomSeed(), style);
      const p = await station.predictFrame(frame);
      const bien = !!p && p.label === kind;
      if (bien) ok++;
      const prev = porFondo[style] ?? [0, 0];
      porFondo[style] = [prev[0] + (bien ? 1 : 0), prev[1] + 1];
    }
    setExam((e) => [...e, { ok, total, porFondo }]);
    setExamBusy(false);
  }, [station]);

  // ----- Nivel 5: conjunto de prueba y umbral -----
  type Item = { yes: boolean; conf: number };
  const [items, setItems] = useState<Item[]>([]);
  const [l5Busy, setL5Busy] = useState(false);
  const addItem = useCallback((yes: boolean, conf: number) => setItems((it) => [...it, { yes, conf }]), []);

  const buildAutoTestSet = useCallback(async () => {
    setL5Busy(true);
    const pos: [CardKind, CardStyle][] = [
      ["estrella", "dia"], ["estrella", "dia"], ["estrella", "dia"], ["estrella", "dia"],
      ["estrella", "noche"], ["estrella", "rayas"], ["estrella", "calido"], ["estrella", "noche"],
    ];
    const neg: [CardKind, CardStyle][] = [
      ["raro", "dia"], ["raro", "noche"], ["nada", "rayas"], ["nada", "calido"],
      ["esfera", "dia"], ["campana", "dia"], ["esfera", "rayas"], ["campana", "noche"],
    ];
    const out: Item[] = [];
    for (const [kind, style] of [...pos, ...neg]) {
      const p = await station.predictFrame(makeCardCanvas(kind, randomSeed(), style));
      out.push({ yes: kind === "estrella", conf: p?.confidences["estrella"] ?? 0 });
    }
    setItems(out);
    setL5Busy(false);
  }, [station]);

  const captureBatch = useCallback(
    async (yes: boolean) => {
      setL5Busy(true);
      for (let i = 0; i < 10; i++) {
        const frame = frameRef.current?.();
        if (frame) {
          const p = await station.predictFrame(frame);
          addItem(yes, p?.confidences["estrella"] ?? 0);
        }
        await new Promise((r) => window.setTimeout(r, 180));
      }
      setL5Busy(false);
    },
    [station, addItem]
  );

  const falseAlarms = items.filter((i) => !i.yes && i.conf >= threshold).length;
  const misses = items.filter((i) => i.yes && i.conf < threshold).length;
  const yesCount = items.filter((i) => i.yes).length;
  const noCount = items.length - yesCount;
  // Mejor umbral posible con ESTE modelo: se prueba cada valor de la barra.
  const minErrors = useMemo(() => {
    let best = Infinity;
    for (let pct = 40; pct <= 99; pct++) {
      const th = pct / 100;
      const e = items.filter((i) => (i.yes ? i.conf < th : i.conf >= th)).length;
      if (e < best) best = e;
    }
    return best;
  }, [items]);
  const errors = falseAlarms + misses;
  const l5Goal = yesCount >= 5 && noCount >= 5 && errors <= minErrors + 1;

  // ----- Jefe final -----
  const [bossPhase, setBossPhase] = useState<"listo" | "juego" | "perdio">("listo");
  const [sequence, setSequence] = useState<SignalId[]>([]);
  const [step, setStep] = useState(0);
  const [bossLeft, setBossLeft] = useState(JEFE_SECONDS);
  const bossStart = useRef(0);

  const startBoss = useCallback(() => {
    const base: SignalId[] = ["estrella", "esfera", "campana"];
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    setSequence([...base, base[Math.floor(Math.random() * 3)]]);
    setStep(0);
    setBossLeft(JEFE_SECONDS);
    bossStart.current = Date.now();
    held.current = { label: null, since: 0 };
    setBossPhase("juego");
    setTesting(true);
  }, [setTesting]);

  useEffect(() => {
    if (levelId !== "jefe" || bossPhase !== "juego") return;
    const id = window.setInterval(() => {
      const left = Math.max(0, JEFE_SECONDS - (Date.now() - bossStart.current) / 1000);
      setBossLeft(left);
      if (left <= 0) setBossPhase("perdio");
    }, 250);
    return () => window.clearInterval(id);
  }, [levelId, bossPhase]);

  // ----- Bonus: Arduino real por Web Serial -----
  const [serialOn, setSerialOn] = useState(false);
  const [serialSim, setSerialSim] = useState(false);
  const [sent, setSent] = useState<Set<TreeState>>(new Set());
  const onSerialConnected = useCallback((c: boolean, sim: boolean) => {
    setSerialOn(c);
    setSerialSim(sim);
    if (!c) setSent(new Set());
  }, []);
  const onSerialSent = useCallback((cmd: TreeState) => setSent((x) => new Set(x).add(cmd)), []);

  // ----- Reacción del árbol y detección sostenida (se llama con cada predicción) -----
  function handlePrediction(p: Prediction) {
    const label = p.label as SignalId;
    const conf = p.confidences[label] ?? 0;
    const ok = conf >= threshold;
    const now = Date.now();
    if (ok) {
      const a = SIGNALS[label]?.accion;
      if (a === "luces") setTree("luces");
      else if (a === "apagar") setTree("off");
      else if (a === "fiesta") setTree("fiesta");
      else if (a === "nada" && !multi) setTree("off");
    }
    if (ok && held.current.label === label) {
      if (now - held.current.since >= holdMs) {
        if (levelId === "jefe") {
          if (bossPhase === "juego" && sequence[step] === label) {
            held.current = { label: null, since: now + 600 }; // pausa breve antes del siguiente paso
            setStep((s) => s + 1);
          }
        } else if (label !== "nada") {
          setTriggered((s) => (s.has(label) ? s : new Set(s).add(label)));
        }
      }
    } else if (!ok || held.current.label !== label) {
      held.current = { label: ok ? label : null, since: now };
    }
    if (levelId === "ensename-a-ver" && label === "estrella" && ok) setLitMs((m) => m + 200);
  }
  useEffect(() => {
    handlerRef.current = handlePrediction;
  });

  // Al volver a entrenar, la prueba de señales empieza de cero.
  function trainNow() {
    setTriggered(new Set());
    setLitMs(0);
    setTree("off");
    held.current = { label: null, since: 0 };
    void station.train(classes);
  }

  // ----- Metas por nivel -----
  const goalMet = useMemo(() => {
    switch (levelId) {
      case "primeras-clases":
        return enough;
      case "ensename-a-ver":
        return trained && (triggered.has("estrella") || litMs >= 1500);
      case "mas-luces":
        return trained && (["estrella", "esfera", "campana"] as SignalId[]).every((s) => triggered.has(s));
      case "modelo-se-equivoca": {
        const varietyOk = tagsDone >= 2;
        if (!varietyOk || !trained) return false;
        if (mode === "nocam") return exam.length > 0 && exam[exam.length - 1].ok / exam[exam.length - 1].total >= 0.7;
        return (["estrella", "esfera", "campana"] as SignalId[]).every((s) => triggered.has(s));
      }
      case "sin-falsas-alarmas":
        return l5Goal;
      case "jefe":
        return bossPhase === "juego" && step >= 4;
      case "bonus":
        return trained && serialOn && sent.has("luces") && sent.has("fiesta");
    }
  }, [levelId, enough, trained, triggered, litMs, tagsDone, mode, exam, l5Goal, bossPhase, step, serialOn, sent]);

  const finish = useCallback(
    (stars: 1 | 2 | 3) => {
      if (finished.current) return;
      finished.current = true;
      onDone({ stars, hintsUsed: clock.hints, elapsedSeconds: clock.elapsed() });
    },
    [onDone, clock]
  );

  useEffect(() => {
    if (!goalMet || solved || levelId === "primeras-clases") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marca la meta cumplida una sola vez
    setSolved(true);
    setMsg(cfg.exito);
    const stars: 1 | 2 | 3 =
      levelId === "jefe" ? (bossLeft >= 40 ? 3 : bossLeft >= 20 ? 2 : 1) : levelId === "bonus" && serialSim ? 1 : starsFromHints(clock.hints);
    const id = window.setTimeout(() => finish(stars), 1800);
    return () => window.clearTimeout(id);
  }, [goalMet]); // eslint-disable-line react-hooks/exhaustive-deps -- solo cuando cambia la meta

  useEffect(() => {
    if (levelId === "jefe" && bossPhase === "juego" && sequence[step]) {
      const target = sequence[step];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- indicación del paso actual
      setMsg(`Paso ${step + 1} de 4: ${mode === "camera" ? "haz" : "toca"} «${signalName(target, mode)}» (${SIGNALS[target].accionTexto}).`);
    }
  }, [levelId, bossPhase, step, sequence, mode]);

  function askHint() {
    clock.useHint();
    setMsg(cfg.pistas[hintIdx % cfg.pistas.length]);
    setHintIdx((n) => n + 1);
  }

  const canSkip = clock.seconds >= SKIP_AFTER_SECONDS && !solved && levelId !== "primeras-clases";

  const needMore = classes.filter((c) => (counts[c] ?? 0) < cfg.minPorClase);
  const etiqueta =
    testing && trained && pred
      ? `${signalName(pred.label as SignalId, mode)} · ${Math.round((pred.confidences[pred.label] ?? 0) * 100)}%`
      : undefined;
  const etiquetaColor = pred && (pred.confidences[pred.label] ?? 0) >= threshold ? "#7dff9a" : "#ffb257";

  const trayKinds: CardKind[] = levelId === "primeras-clases" ? ["estrella", "nada"] : ["estrella", "esfera", "campana", "nada"];
  const trayStyles: CardStyle[] = levelId === "modelo-se-equivoca" || levelId === "sin-falsas-alarmas" || levelId === "bonus" ? ["dia", ...NEW_STYLES] : ["dia"];

  const showTrain = levelId !== "primeras-clases";
  const showTree = true;

  return (
    <LevelFrame
      levelNumber={levelNumber}
      title={cfg.titulo}
      meta={cfg.meta}
      minutesLeft={Math.max(5, 60 - levelNumber * 8)}
      seconds={clock.seconds}
      onExit={onExit}
      clockLabel={levelId === "jefe" && bossPhase === "juego" ? `${Math.ceil(bossLeft)}` : undefined}
    >
      <div className="ar-nivel__izq">
        <LiveView
          frameRef={frameRef}
          trayKinds={trayKinds}
          trayStyles={trayStyles}
          trayCount={trayStyles.length > 1 ? 8 : trayKinds.length * 2}
          etiqueta={etiqueta}
          etiquetaColor={etiquetaColor}
        />

        <div className="ar-clases">
          {classes.map((c) => (
            <ClassCard
              key={c}
              id={c}
              mode={mode}
              count={counts[c] ?? 0}
              min={cfg.minPorClase}
              recording={recording === c}
              onStart={() => station.startRecording(c, levelId === "modelo-se-equivoca" ? { tag: tag, style: mode === "nocam" ? tagDef.style : "dia" } : undefined)}
              onStop={station.stopRecording}
            />
          ))}
        </div>

        {levelId === "modelo-se-equivoca" && (
          <div className="ar-panel">
            <p className="ar-panel__titulo">{t("variedadTitulo")}</p>
            <p className="ar-panel__texto">{mode === "camera" ? t("variedadAyudaCam") : t("variedadAyudaNocam")}</p>
            <div className="ar-chips" role="radiogroup" aria-label={t("variedadTitulo")}>
              {varietyTags.map((v) => (
                <button key={v.id} type="button" role="radio" aria-checked={tag === v.id} className={`ar-chip ${tag === v.id ? "ar-chip--sel" : ""}`} onClick={() => setTag(v.id)}>
                  {v.label} · {tagCounts[v.id] ?? 0}
                </button>
              ))}
            </div>
            <p className="ar-panel__texto">{t("variedadProgreso", { n: tagsDone })}</p>
            {mode === "nocam" && (
              <div className="ar-examen">
                <button type="button" className="ar-btn ar-btn--chico" disabled={!trained || examBusy} onClick={() => void runExam()}>
                  {t("examen")}
                </button>
                {exam.map((e, i) => (
                  <span key={i} className={`ar-examen__res ${e.ok / e.total >= 0.7 ? "ar-examen__res--bien" : ""}`}>
                    {t("examenIntento", { n: i + 1, ok: e.ok, total: e.total })} (
                    {(Object.entries(e.porFondo) as [CardStyle, [number, number]][]).map(([st, [a, b]]) => `${t(`fondo_${st}`)} ${a}/${b}`).join(" · ")})
                  </span>
                ))}
                {!trained && <span className="ar-panel__texto">{t("examenNecesitaEntrenar")}</span>}
              </div>
            )}
          </div>
        )}

        {levelId === "bonus" && <SerialPanel tree={tree} onSent={onSerialSent} onConnectedChange={onSerialConnected} />}

        {levelId === "sin-falsas-alarmas" && (
          <div className="ar-panel">
            <p className="ar-panel__titulo">{t("umbralTitulo")}</p>
            <label className="ar-umbral">
              <span>{t("umbral")}: {Math.round(threshold * 100)}%</span>
              <input type="range" min={40} max={99} value={Math.round(threshold * 100)} onChange={(e) => setThreshold(Number(e.target.value) / 100)} />
            </label>
            <div className="ar-recta" role="img" aria-label={t("rectaAria", { sis: yesCount, nos: noCount })}>
              {items.map((it, i) => (
                <span key={i} className={`ar-punto ${it.yes ? "ar-punto--si" : "ar-punto--no"}`} style={{ left: `${Math.min(98, Math.max(1, it.conf * 100))}%`, top: `${12 + ((i * 29) % 60)}%` }} />
              ))}
              <span className="ar-recta__linea" style={{ left: `${threshold * 100}%` }} />
            </div>
            <p className="ar-panel__texto">
              <span className="ar-leyenda ar-leyenda--si" /> {t("puntosSi")} &nbsp; <span className="ar-leyenda ar-leyenda--no" /> {t("puntosNo")}
            </p>
            <p className="ar-panel__texto ar-panel__texto--fuerte">
              {t("falsasAlarmas", { n: falseAlarms })} · {t("senalesPerdidas", { n: misses })}
            </p>
            {items.length > 0 && <p className="ar-panel__texto">{t("mejorPosible", { n: minErrors })}</p>}
            {mode === "nocam" ? (
              <button type="button" className="ar-btn ar-btn--chico" disabled={!trained || l5Busy} onClick={() => void buildAutoTestSet()}>
                {t("armarPrueba")}
              </button>
            ) : (
              <div className="ar-examen">
                <button type="button" className="ar-btn ar-btn--chico" disabled={!trained || l5Busy} onClick={() => void captureBatch(true)}>
                  {t("grabarSi")}
                </button>
                <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" disabled={!trained || l5Busy} onClick={() => void captureBatch(false)}>
                  {t("grabarNo")}
                </button>
              </div>
            )}
            {items.length > 0 && (
              <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={() => setItems([])}>
                {t("borrarPrueba")}
              </button>
            )}
            {!trained && <p className="ar-panel__texto">{t("examenNecesitaEntrenar")}</p>}
          </div>
        )}
      </div>

      {showTree && (
        <div className="ar-nivel__der">
          <div className="ar-escena">
            <TreeScene state={tree} />
            <div className="ar-escena__acciones">
              {classes
                .filter((c) => c !== "nada")
                .map((c) => (
                  <span key={c} className={`ar-accion ${triggered.has(c) || (levelId === "ensename-a-ver" && c === "estrella" && tree === "luces") ? "ar-accion--hecha" : ""}`} style={{ background: SIGNALS[c].color }}>
                    {signalName(c, mode)} → {SIGNALS[c].accionTexto}
                    {triggered.has(c) ? " ✓" : ""}
                  </span>
                ))}
            </div>
            {levelId === "primeras-clases" ? (
              <div className="ar-confianza">
                <span className="ar-confianza__titulo">{t("tusDatos")}</span>
                {classes.map((c) => (
                  <div className="ar-barra-fila" key={c}>
                    <span>{signalName(c, mode)}</span>
                    <div className="ar-barra" role="img" aria-label={`${signalName(c, mode)}: ${counts[c] ?? 0}`}>
                      <div className="ar-barra__relleno" style={{ width: `${Math.min(100, ((counts[c] ?? 0) / cfg.minPorClase) * 100)}%`, background: SIGNALS[c].color }} />
                    </div>
                    <span>{counts[c] ?? 0}/{cfg.minPorClase}</span>
                  </div>
                ))}
                <span className="ar-confianza__nota">{t("tusDatosNota")}</span>
              </div>
            ) : (
            <ConfidenceBars classes={classes} confidences={testing && trained ? (pred?.confidences ?? null) : null} threshold={threshold} mode={mode} empty={t("sinPrediccion")} />
            )}
          </div>

          {levelId === "jefe" && (
            <div className="ar-jefe">
              {bossPhase === "listo" && (
                <button type="button" className="ar-btn ar-btn--verde" disabled={!trained} onClick={startBoss}>
                  {trained ? t("jefeEmpezar") : t("jefeNecesitaEntrenar")}
                </button>
              )}
              {bossPhase === "juego" && (
                <>
                  <div className="ar-jefe__secuencia" aria-label="Secuencia">
                    {sequence.map((s, i) => (
                      <span key={i} className={`ar-jefe__paso ${i < step ? "ar-jefe__paso--hecho" : i === step ? "ar-jefe__paso--actual" : ""}`} style={{ background: SIGNALS[s].color }}>
                        {i + 1}. {signalName(s, mode)}
                      </span>
                    ))}
                  </div>
                  <div className="ar-jefe__tiempo" role="timer" aria-label={t("tiempoRestante")}>
                    <div style={{ width: `${(bossLeft / JEFE_SECONDS) * 100}%` }} />
                  </div>
                </>
              )}
              {bossPhase === "perdio" && (
                <div className="ar-jefe__perdio">
                  <p>{t("jefePerdio")}</p>
                  <button type="button" className="ar-btn ar-btn--verde" onClick={startBoss}>
                    {t("jefeReintentar")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="ar-nivel__abajo">
        <LuceroBubble
          action={
            <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={askHint} disabled={solved}>
              {t("pista")}
            </button>
          }
        >
          {msg}
          {!enough && levelId !== "ensename-a-ver" && levelId !== "jefe" && levelId !== "sin-falsas-alarmas" && needMore.length > 0 && (
            <span className="ar-lucero__falta"> {t("faltan", { clases: needMore.map((c) => signalName(c, mode)).join(", ") })}</span>
          )}
        </LuceroBubble>

        {levelId === "primeras-clases" ? (
          <button type="button" className="ar-btn ar-btn--verde ar-btn--grande" disabled={!enough || solved} onClick={() => { setSolved(true); setMsg(cfg.exito); window.setTimeout(() => finish(starsFromHints(clock.hints)), 1200); }}>
            {t("listo")}
          </button>
        ) : (
          <>
            {showTrain && (
              <button type="button" className="ar-btn ar-btn--morado ar-btn--grande" disabled={!enough || training || solved} onClick={trainNow}>
                {training ? t("entrenando") : t("entrenar")}
              </button>
            )}
            {showTrain && levelId !== "jefe" && (
              <button type="button" className="ar-btn ar-btn--verde ar-btn--grande" disabled={!trained || solved} onClick={() => setTesting(!testing)}>
                {testing ? t("pausar") : t("probar")}
              </button>
            )}
          </>
        )}
        {canSkip && (
          <button type="button" className="ar-btn ar-btn--claro ar-btn--chico" onClick={() => finish(1)}>
            {t("continuarAunque")}
          </button>
        )}
        {!enough && showTrain && <p className="ar-nivel__nota">{t("faltanFotos", { n: cfg.minPorClase })}</p>}
        {station.training && <p className="ar-nivel__nota">{t("entrenandoNota")}</p>}
      </div>

      {trainer && null}
    </LevelFrame>
  );
}
