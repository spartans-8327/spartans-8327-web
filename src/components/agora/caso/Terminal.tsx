"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Database } from "sql.js";
import { CASO } from "@/lib/agora/content/caso";
import { useLevelClock, starsFromHints } from "@/lib/agora/course/use-level-clock";
import { compararResultados, faltantes } from "@/lib/agora/caso/comparar.mjs";
import { openEventDb, readSchema, runQuery, type RunOutcome, type TableSchema } from "@/lib/agora/caso/db";
import { NIVELES, etiquetaRequisito } from "@/lib/agora/caso/niveles";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import SqlEditor from "./SqlEditor";
import ResultTable from "./ResultTable";
import { BitBubble } from "./Bit";

type Props = { levelId: string; levelNumber: number; onDone: (o: LevelOutcome) => void; onExit: () => void };

const T = CASO.terminal;

export default function Terminal({ levelId, levelNumber, onDone, onExit }: Props) {
  const nivel = NIVELES[levelId];
  const clock = useLevelClock();
  const [db, setDb] = useState<Database | null>(null);
  const [fallo, setFallo] = useState(false);
  const [intento, setIntento] = useState(0);
  const [schema, setSchema] = useState<TableSchema[]>([]);
  const [paso, setPaso] = useState(0);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [veredicto, setVeredicto] = useState<{ ok: boolean; texto: string } | null>(null);
  const [ayudas, setAyudas] = useState(0); // ayudas mostradas en el paso actual
  const [panel, setPanel] = useState<"esquema" | "manual" | null>(null);
  const [resuelto, setResuelto] = useState(false);
  const sqlRef = useRef("");
  const tarea = nivel.tareas[paso];
  const ultima = paso === nivel.tareas.length - 1;

  useEffect(() => {
    let vivo = true;
    openEventDb().then(
      (d) => {
        if (!vivo) return;
        setDb(d);
        setSchema(readSchema(d));
        setFallo(false);
      },
      () => vivo && setFallo(true)
    );
    return () => {
      vivo = false;
    };
  }, [intento]);

  const referencia = useMemo(() => (db ? runQuery(db, tarea.referencia) : null), [db, tarea]);

  const ejecutar = useCallback(() => {
    if (!db || !referencia?.ok) return;
    const r = runQuery(db, sqlRef.current);
    setOutcome(r);
    if (!r.ok) return setVeredicto(null);
    const falta = faltantes(sqlRef.current, tarea.requiere);
    if (falta.length) return setVeredicto({ ok: false, texto: T.usa(falta.map(etiquetaRequisito).join(", ")) });
    const c = compararResultados(r, referencia, !!tarea.ordenado);
    if (c.ok) {
      setVeredicto({ ok: true, texto: tarea.exito });
      setResuelto(true);
      return;
    }
    const msg =
      c.motivo === "columnas" ? T.columnas(r.columns.length, referencia.columns.length)
      : c.motivo === "filas" ? T.nFilas(r.values.length, referencia.values.length)
      : c.motivo === "orden" ? T.orden
      : T.valores;
    setVeredicto({ ok: false, texto: msg });
  }, [db, referencia, tarea]);

  function pedirAyuda() {
    if (ayudas >= tarea.ayudas.length) return;
    clock.useHint();
    setAyudas((n) => n + 1);
  }

  function siguientePaso() {
    setPaso((p) => p + 1);
    sqlRef.current = "";
    setOutcome(null);
    setVeredicto(null);
    setAyudas(0);
    setResuelto(false);
  }

  const cambio = (t: string) => {
    sqlRef.current = t;
  };

  return (
    <div className="agora__pantalla cs-nivel">
      <header className="cs-barra">
        <button type="button" className="cs-salir" onClick={onExit} aria-label={CASO.tablero.volver}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a0c2e" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="cs-barra__titulo">
          <span>{levelId === "bonus" ? "Bonus" : `Pista ${levelNumber} de 6`}</span>
          <h1>{T.titulo(nivel.titulo.replace(/^[^·]*·\s*/, ""))}</h1>
        </div>
        <div className="cs-barra__meta">
          <span>{nivel.tareas.length > 1 ? T.tarea(paso + 1, nivel.tareas.length) : ""}</span>
          <strong>{nivel.meta}</strong>
        </div>
      </header>

      {!db ? (
        <div className="cs-cargando" role="status">
          {fallo ? (
            <>
              <p>{T.errorCarga}</p>
              <button type="button" className="cs-btn" onClick={() => { setFallo(false); setIntento((n) => n + 1); }}>{T.reintentar}</button>
            </>
          ) : (
            <p>{T.cargando}</p>
          )}
        </div>
      ) : (
        <div className="cs-cuerpo">
          <section className="cs-ventana cs-ventana--terminal">
            <div className="cs-ventana__titulo">{T.titulo(nivel.titulo.replace(/^[^·]*·\s*/, ""))}</div>
            <p className="cs-mision"><strong>{T.mision}:</strong> {tarea.mision}</p>
            <SqlEditor key={`${levelId}-${paso}`} initial={tarea.inicio} onChange={cambio} onRun={ejecutar} label="Editor de SQL" />
            <div className="cs-acciones">
              <button type="button" className="cs-btn cs-btn--verde" onClick={ejecutar} data-testid="ejecutar" disabled={resuelto}>{T.ejecutar}</button>
              <button type="button" className="cs-btn cs-btn--claro" onClick={pedirAyuda} disabled={ayudas >= tarea.ayudas.length || resuelto}>
                {T.pista} <small>{T.pistaCosto}</small>
              </button>
              <button type="button" className="cs-btn cs-btn--claro cs-solo-movil" onClick={() => setPanel(panel ? null : "esquema")}>{T.mostrarPanel}</button>
              <span className="cs-atajo">{T.ctrl}</span>
            </div>
            {ayudas > 0 && (
              <ul className="cs-ayudas">
                {tarea.ayudas.slice(0, ayudas).map((a) => <li key={a}>💡 {a}</li>)}
              </ul>
            )}
            <div className="cs-resultado" aria-live="polite">
              <h2 className="cs-sub">{T.resultado}</h2>
              <ResultTable outcome={outcome} />
              {veredicto && (
                <p className={veredicto.ok ? "cs-bien" : "cs-mal"} role="status" data-testid={veredicto.ok ? "bien" : "mal"}>
                  {veredicto.ok ? `✓ ${T.bien} ` : "✗ "}
                  {veredicto.texto}
                </p>
              )}
            </div>
            {resuelto && !ultima && (
              <button type="button" className="cs-btn cs-btn--verde" onClick={siguientePaso} data-testid="siguiente">{T.siguientePaso}</button>
            )}
            {resuelto && ultima && (
              <div className="cs-desbloqueo" role="status" data-testid="pista-desbloqueada">
                <strong>{T.desbloqueada}</strong>
                <p><b>{nivel.pista.titulo}:</b> {nivel.pista.texto}</p>
                <button
                  type="button"
                  className="cs-btn cs-btn--verde"
                  data-testid="continuar"
                  onClick={() => onDone({ stars: starsFromHints(clock.hints), hintsUsed: clock.hints, elapsedSeconds: clock.elapsed() })}
                >
                  {T.alTablero}
                </button>
              </div>
            )}
          </section>

          <aside className={`cs-lateral ${panel ? "cs-lateral--abierto" : ""}`}>
            <div className="cs-ventana">
              <div className="cs-ventana__titulo">{T.esquema} · evento.db</div>
              <div className="cs-esquema">
                {schema.map((t) => (
                  <div key={t.name} className="cs-tbl">
                    <b>{t.name}</b>
                    <span>{t.columns.join(" · ")}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cs-ventana">
              <div className="cs-ventana__titulo">{T.manual} · {nivel.manual.titulo}</div>
              <div className="cs-manual">
                <p>{nivel.manual.texto}</p>
                <pre>{nivel.manual.ejemplo}</pre>
              </div>
            </div>
            <BitBubble>{nivel.bit}</BitBubble>
          </aside>
        </div>
      )}
    </div>
  );
}
