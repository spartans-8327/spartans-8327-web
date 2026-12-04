"use client";

import { useState } from "react";
import { CASO, SOSPECHOSOS } from "@/lib/agora/content/caso";
import { useLevelClock } from "@/lib/agora/course/use-level-clock";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { NIVELES, PISTA_IDS } from "@/lib/agora/caso/niveles";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import { BitBubble } from "./Bit";

const A = CASO.acusacion;
const normaliza = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
// Acepta «Leo Duarte», «leo duarte», «Duarte, Leo»…
export const esCulpable = (txt: string) => {
  const w = normaliza(txt).split(" ");
  return w.includes("leo") && w.includes("duarte");
};
// Nombres de pila de los 5 sospechosos: si alguien escribe solo uno (sin
// apellido), no revela ni arriesga nada — así que tampoco cuenta como intento.
const NOMBRES_PILA = SOSPECHOSOS.map((s) => normaliza(s.nombre).split(" ")[0]);
const esSoloNombrePila = (txt: string) => {
  const w = normaliza(txt).split(" ").filter(Boolean);
  return w.length === 1 && NOMBRES_PILA.includes(w[0]);
};

export default function Acusacion({ onDone, onExit }: { onDone: (o: LevelOutcome) => void; onExit: () => void }) {
  const clock = useLevelClock();
  const { progress } = useAgoraProgress();
  const [nombre, setNombre] = useState("");
  const [intentos, setIntentos] = useState(0);
  const [ayudas, setAyudas] = useState(0);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const pistas = PISTA_IDS.filter((id) => progress.courses.caso.levels[id]);

  function acusar(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return setMsg(A.vacio);
    if (esSoloNombrePila(nombre)) return setMsg(A.soloNombre);
    if (esCulpable(nombre)) {
      setOk(true);
      setMsg(A.bien);
    } else {
      setIntentos((n) => n + 1);
      setMsg(A.mal);
    }
  }

  function ayuda() {
    if (ayudas >= A.ayudas.length) return;
    clock.useHint();
    setAyudas((n) => n + 1);
  }

  const estrellasIntentos = intentos === 0 ? 3 : intentos === 1 ? 2 : 1;
  const estrellasAyudas = clock.hints === 0 ? 3 : clock.hints === 1 ? 2 : 1;
  const stars = Math.min(estrellasIntentos, estrellasAyudas) as 1 | 2 | 3;

  return (
    <div className="agora__pantalla cs-nivel">
      <header className="cs-barra">
        <button type="button" className="cs-salir" onClick={onExit} aria-label={CASO.tablero.volver}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a0c2e" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="cs-barra__titulo"><span>Acusación</span><h1>{A.titulo}</h1></div>
        <div className="cs-barra__meta"><span>Misión</span><strong>{A.meta}</strong></div>
      </header>
      <div className="cs-cuerpo cs-cuerpo--acusacion">
        <section className="cs-ventana">
          <div className="cs-ventana__titulo">{A.titulo}</div>
          <form className="cs-form" onSubmit={acusar}>
            <label htmlFor="culpable" className="cs-sub">{A.meta}</label>
            <input id="culpable" className="cs-input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder={A.placeholder} autoComplete="off" maxLength={40} disabled={ok} />
            <div className="cs-acciones">
              <button type="submit" className="cs-btn cs-btn--rojo" disabled={ok} data-testid="acusar">{A.acusar}</button>
              <button type="button" className="cs-btn cs-btn--claro" onClick={ayuda} disabled={ok || ayudas >= A.ayudas.length}>PISTA <small>−10 XP</small></button>
            </div>
          </form>
          {ayudas > 0 && <ul className="cs-ayudas">{A.ayudas.slice(0, ayudas).map((a) => <li key={a}>💡 {a}</li>)}</ul>}
          {msg && <p className={ok ? "cs-bien" : "cs-mal"} role="status" data-testid={ok ? "acierto" : "fallo"}>{msg}</p>}
          {ok && (
            <div className="cs-desbloqueo">
              <p>{A.final}</p>
              <button
                type="button"
                className="cs-btn cs-btn--verde"
                data-testid="continuar"
                onClick={() => onDone({ stars, hintsUsed: clock.hints, elapsedSeconds: clock.elapsed(), failedAttempts: intentos })}
              >
                {A.continuar}
              </button>
            </div>
          )}
        </section>
        <aside className="cs-lateral cs-lateral--abierto">
          <div className="cs-ventana">
            <div className="cs-ventana__titulo">{A.pistasTitulo}</div>
            <div className="cs-notas cs-notas--lista">
              {pistas.length === 0 && <p className="cs-notas__vacio">{A.sinPistas}</p>}
              {pistas.map((id) => (
                <div key={id} className="cs-nota"><b>{NIVELES[id].pista.titulo}</b><p>{NIVELES[id].pista.texto}</p></div>
              ))}
            </div>
          </div>
          <BitBubble>{A.bit}</BitBubble>
        </aside>
      </div>
    </div>
  );
}
