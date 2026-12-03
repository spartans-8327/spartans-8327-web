"use client";

import { useMemo, useState } from "react";
import { PROLOGO } from "@/lib/agora/content/arbolito";
import { makeRng } from "@/lib/agora/vision/frames";
import { starsFromHints, useLevelClock } from "@/lib/agora/course/use-level-clock";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";
import LevelFrame from "./LevelFrame";
import { LuceroBubble } from "./ui";

// Foto de 16×16 píxeles (dibujo propio): una estrella dorada y dos esferas.
const MAPA = [
  "................",
  ".......yy.......",
  ".......yy.......",
  "......yyyy......",
  "..yyyyyyyyyyyy..",
  "...yyyyyyyyyy...",
  "....yyyyyyyy....",
  ".....yyyyyy.....",
  ".....yyyyyy.....",
  "....yyy..yyy....",
  "....yy....yy....",
  "................",
  "...rrr..ggg.....",
  "..rrrrr.gggg....",
  "..rrrrr.gggg....",
  "...rrr...gg.....",
];
const PALETA: Record<string, [number, number, number]> = {
  ".": [14, 22, 62],
  y: [255, 210, 63],
  r: [226, 59, 38],
  g: [60, 198, 90],
};

type Px = { r: number; g: number; b: number };

export default function Prologo({ onDone, onExit }: { onDone: (o: LevelOutcome) => void; onExit: () => void }) {
  const clock = useLevelClock();
  const [zoom, setZoom] = useState(1);
  const [vistos, setVistos] = useState<Set<number>>(new Set());
  const [sel, setSel] = useState<number | null>(null);
  const [fallos, setFallos] = useState(0);
  const [respuesta, setRespuesta] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>(PROLOGO.intro);
  const [hintIdx, setHintIdx] = useState(0);

  const pixeles = useMemo<Px[]>(() => {
    const rnd = makeRng(8327);
    return MAPA.flatMap((fila) =>
      fila.split("").map((ch) => {
        const [r, g, b] = PALETA[ch];
        const ruido = () => Math.round((rnd() - 0.5) * 10);
        const clamp = (n: number) => Math.max(0, Math.min(255, n));
        return { r: clamp(r + ruido()), g: clamp(g + ruido()), b: clamp(b + ruido()) };
      })
    );
  }, []);

  const celda = 14 + zoom * 7; // 21 px a 77 px
  const verNumeros = zoom >= 6;
  const listoParaQuiz = vistos.size >= 3;
  const acerto = respuesta === PROLOGO.quizCorrecta;

  function tocar(i: number) {
    if (!verNumeros) {
      setMsg("Acércate más: sube el zoom hasta ver los cuadritos con sus números.");
      return;
    }
    setSel(i);
    setVistos((s) => new Set(s).add(i));
  }

  function responder(i: number) {
    if (acerto) return;
    setRespuesta(i);
    if (i === PROLOGO.quizCorrecta) {
      setMsg(PROLOGO.quizExito);
      window.setTimeout(() => onDone({ stars: starsFromHints(clock.hints + fallos), hintsUsed: clock.hints, elapsedSeconds: clock.elapsed() }), 1800);
    } else {
      setFallos((f) => f + 1);
      setMsg(PROLOGO.quizError);
    }
  }

  function pista() {
    clock.useHint();
    setMsg(PROLOGO.pistas[hintIdx % PROLOGO.pistas.length]);
    setHintIdx((n) => n + 1);
  }

  const p = sel !== null ? pixeles[sel] : null;

  return (
    <LevelFrame levelNumber={0} title={PROLOGO.titulo} meta={PROLOGO.meta} minutesLeft={60} seconds={clock.seconds} onExit={onExit}>
      <div className="ar-prologo">
        <div className="ar-prologo__zoom">
          <label>
            <span>Zoom: {zoom}×</span>
            <input type="range" min={1} max={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" />
          </label>
          <p className="ar-panel__texto">{PROLOGO.zoomInstruccion}</p>
          <div className="ar-prologo__visor" tabIndex={0} aria-label="Foto de 16 por 16 píxeles">
            <div className="ar-prologo__rejilla" style={{ gridTemplateColumns: `repeat(16, ${celda}px)`, gap: zoom >= 4 ? 1 : 0 }}>
              {pixeles.map((px, i) => (
                <button
                  key={i}
                  type="button"
                  className={`ar-pixel ${sel === i ? "ar-pixel--sel" : ""}`}
                  style={{ width: celda, height: celda, background: `rgb(${px.r},${px.g},${px.b})`, fontSize: Math.max(6, celda / 7) }}
                  onClick={() => tocar(i)}
                  aria-label={`Píxel ${i + 1}`}
                >
                  {verNumeros && (
                    <span className="ar-pixel__nums" style={{ color: px.r + px.g + px.b > 380 ? "#0b1430" : "#fff" }}>
                      {px.r}
                      <br />
                      {px.g}
                      <br />
                      {px.b}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ar-prologo__lado">
          <div className="ar-panel">
            <p className="ar-panel__titulo">Píxel elegido</p>
            {p ? (
              <div className="ar-rgb">
                <span className="ar-rgb__muestra" style={{ background: `rgb(${p.r},${p.g},${p.b})` }} />
                <div>
                  <p><b style={{ color: "#ff6b6b" }}>R</b> {p.r}</p>
                  <p><b style={{ color: "#7dff9a" }}>G</b> {p.g}</p>
                  <p><b style={{ color: "#6bb8ff" }}>B</b> {p.b}</p>
                </div>
              </div>
            ) : (
              <p className="ar-panel__texto">Toca un cuadrito cuando el zoom sea 6× o más.</p>
            )}
            <p className="ar-panel__texto ar-panel__texto--fuerte">Píxeles revisados: {Math.min(3, vistos.size)} / 3</p>
          </div>

          {listoParaQuiz && (
            <div className="ar-panel">
              <p className="ar-panel__titulo">{PROLOGO.quizPregunta}</p>
              <div className="ar-opciones">
                {PROLOGO.quizOpciones.map((o, i) => (
                  <button key={o} type="button" className={`ar-opcion ${respuesta === i ? (i === PROLOGO.quizCorrecta ? "ar-opcion--bien" : "ar-opcion--mal") : ""}`} onClick={() => responder(i)}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ar-nivel__abajo">
        <LuceroBubble
          action={
            <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={pista}>
              Pista (−10 XP)
            </button>
          }
        >
          {msg}
        </LuceroBubble>
      </div>
    </LevelFrame>
  );
}
