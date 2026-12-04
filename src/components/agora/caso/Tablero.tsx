"use client";

import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { COURSES } from "@/lib/agora/catalog";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { CASO, SOSPECHOSOS } from "@/lib/agora/content/caso";
import { NIVELES, PISTA_IDS } from "@/lib/agora/caso/niveles";

type Props = { onSelect: (levelId: string) => void; onBack: () => void };

// Tablero de pistas (diseño CasoTablero): sospechosos, notas pegadas con las
// pistas ya resueltas y la lista de pistas con su estado. Se arma solo con el
// progreso guardado; no hace falta guardar nada más.
export default function Tablero({ onSelect, onBack }: Props) {
  const T = CASO.tablero;
  const router = useRouter();
  const { progress, isLevelUnlocked } = useAgoraProgress();
  const levels = COURSES.caso.levels;
  const hecho = (id: string) => !!progress.courses.caso.levels[id];
  // Notas del corcho: Caso 0 + las 5 pistas + el bonus (no la Acusación en sí).
  const notaIds = levels.filter((l) => l.id !== "acusacion").map((l) => l.id);
  const resueltas = PISTA_IDS.filter(hecho);
  const siguiente = levels.findIndex((l, i) => !hecho(l.id) && isLevelUnlocked("caso", i) && l.required !== false);
  const cruzado = hecho("cruzar-pistas");
  const faltan = PISTA_IDS.length - resueltas.length;
  const acusacionLista = isLevelUnlocked("caso", levels.findIndex((l) => l.id === "acusacion"));
  const nextId = levels[siguiente]?.id;
  const terminado = hecho("acusacion");

  return (
    <div className="agora__pantalla cs-tablero">
      <header className="cs-tablero__cabeza">
        <button type="button" className="cs-salir" onClick={onBack} aria-label={T.volver}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a0c2e" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div>
          <h1>{T.titulo}</h1>
          <p>{T.caso}</p>
        </div>
        <span className="cs-chip">{T.pistas(resueltas.length, PISTA_IDS.length)}</span>
      </header>

      <div className="cs-tablero__cuerpo">
        <section className="cs-corcho" aria-label="Sospechosos y notas">
          <p className="cs-corcho__resumen">{T.resumen}</p>
          <ul className="cs-sospechosos">
            {SOSPECHOSOS.map((s) => {
              const visible = !s.aparece || hecho(s.aparece);
              return (
                <li key={s.id} className={`cs-sospechoso ${visible ? "" : "cs-sospechoso--oculto"}`} data-sospechoso={s.id}>
                  {visible ? (
                    <>
                      {s.img ? <Image src={s.img} alt="" width={72} height={72} /> : <span className="cs-silueta" aria-hidden="true">👤</span>}
                      <strong>{s.nombre}</strong>
                      <small>{s.rol}</small>
                      {s.aparece && !cruzado && <em className="cs-nuevo">¡NUEVO!</em>}
                      {cruzado && <span className={`cs-nota-sosp ${s.id === "leo" ? "cs-nota-sosp--rojo" : ""}`}>{s.nota}</span>}
                    </>
                  ) : (
                    <>
                      <span className="cs-silueta" aria-hidden="true">?</span>
                      <strong>{T.bloqueado}</strong>
                      <small>{T.bloqueadoTexto}</small>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="cs-notas">
            {resueltas.length === 0 && <p className="cs-notas__vacio">{T.sinPistas}</p>}
            {notaIds.filter(hecho).map((id) => (
              <div key={id} className="cs-nota">
                <b>{NIVELES[id].pista.titulo}</b>
                <p>{NIVELES[id].pista.texto}</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="cs-pistas">
          <h2 className="cs-sub">{T.pistas(resueltas.length, PISTA_IDS.length)}</h2>
          <ol className="cs-pistas__lista">
            {levels.map((l, i) => {
              const ok = hecho(l.id);
              const abierto = isLevelUnlocked("caso", i);
              return (
                <li key={l.id}>
                  <button type="button" className={`cs-pista ${ok ? "cs-pista--hecha" : ""} ${i === siguiente ? "cs-pista--actual" : ""}`} disabled={!abierto} onClick={() => onSelect(l.id)}>
                    <span aria-hidden="true">{ok ? "✓" : abierto ? "▶" : "●"}</span>
                    <span>{T.pistaNombre[l.id]}{l.required === false ? " (bonus)" : ""}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {nextId && (
            <button type="button" className="cs-btn cs-btn--verde" onClick={() => onSelect(nextId)} data-testid="ir-terminal">{T.terminal}</button>
          )}
          {acusacionLista && !hecho("acusacion") && (
            <button type="button" className="cs-btn cs-btn--rojo" onClick={() => onSelect("acusacion")}>{T.acusar}</button>
          )}
          {terminado && (
            <button type="button" className="cs-btn cs-btn--verde" onClick={() => router.push("/agora/certificado/caso")}>
              {CASO.victoria.verCertificado}
            </button>
          )}
          {!acusacionLista && <p className="cs-pistas__faltan">{T.faltan(faltan)}</p>}
        </aside>
      </div>
    </div>
  );
}
