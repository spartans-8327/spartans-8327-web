"use client";

import Image from "next/image";
import { useState } from "react";
import { TALOS } from "@/lib/agora/content/talos";
import { useLevelClock } from "@/lib/agora/course/use-level-clock";
import type { LevelOutcome } from "@/components/agora/course/LevelFinish";

type Props = { onDone: (o: LevelOutcome) => void; onExit: () => void };

const P = TALOS.prologo;

// Prólogo: placa Arduino interactiva (6 partes que se tocan) y un pequeño
// rompecabezas para cerrar el circuito (5V → resistencia → LED → GND).
export default function Prologo({ onDone, onExit }: Props) {
  const clock = useLevelClock();
  const [vistas, setVistas] = useState<Set<string>>(new Set());
  const [actual, setActual] = useState<string | null>(null);
  const [paso, setPaso] = useState(0);
  const [errores, setErrores] = useState(0);
  const [aviso, setAviso] = useState("");
  // Piezas revueltas: nunca aparecen en el orden correcto.
  const [piezas] = useState(() => {
    const orden = P.circuito.orden;
    const base = [...P.circuito.piezas];
    let barajadas = base;
    do {
      barajadas = [...base];
      for (let i = barajadas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [barajadas[i], barajadas[j]] = [barajadas[j], barajadas[i]];
      }
    } while (barajadas.every((p, i) => p.id === orden[i]));
    return barajadas;
  });

  const todas = vistas.size === P.partes.length;
  const cerrado = paso === P.circuito.orden.length;
  const parte = P.partes.find((p) => p.id === actual);

  function tocar(id: string) {
    setActual(id);
    setVistas((s) => new Set(s).add(id));
  }

  function pieza(id: string) {
    if (cerrado) return;
    if (P.circuito.orden[paso] === id) {
      setPaso(paso + 1);
      setAviso(paso + 1 === P.circuito.orden.length ? P.circuito.bien : "");
    } else {
      setErrores((n) => n + 1);
      setAviso(P.circuito.mal);
    }
  }

  const stars: 1 | 2 | 3 = errores === 0 ? 3 : errores <= 2 ? 2 : 1;
  const zonas = [
    { id: "usb", x: 6, y: 28, w: 18, h: 30, label: "USB" },
    { id: "chip", x: 52, y: 36, w: 26, h: 28, label: "ATmega" },
    { id: "digitales", x: 36, y: 6, w: 56, h: 12, label: "0–13" },
    { id: "analogicos", x: 52, y: 84, w: 38, h: 11, label: "A0–A5" },
    { id: "5v", x: 28, y: 84, w: 9, h: 11, label: "5V" },
    { id: "gnd", x: 38, y: 84, w: 9, h: 11, label: "GND" },
  ];

  return (
    <div className="agora__pantalla tl-nivel tl-prologo">
      <header className="tl-nivel__cabeza">
        <button type="button" className="tl-salir" onClick={onExit} aria-label={TALOS.ui.volverMapa}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2b1a14" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="tl-nivel__titulo">
          <span>{TALOS.ui.prologo}</span>
          <h1>{P.titulo}</h1>
        </div>
        <div className="tl-nivel__meta">
          <span>{TALOS.ui.meta}</span>
          <strong>{P.meta}</strong>
        </div>
      </header>
      <div className="tl-prologo__cuerpo">
        <section className="tl-panel">
          <div className="tl-hefesto">
            <Image src="/agora/personajes/hefesto.svg" alt="" width={72} height={72} />
            <p>{P.hefesto}</p>
          </div>
          <p>{P.intro}</p>
          <div className="tl-placa" role="group" aria-label="Placa Arduino UNO">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="tl-placa__svg">
              <rect x="1" y="1" width="98" height="98" rx="5" fill="#0d6f7a" stroke="#06333a" strokeWidth="1.5" />
              <rect x="6" y="28" width="18" height="30" rx="2" fill="#b9c1c4" />
              <rect x="52" y="36" width="26" height="28" rx="2" fill="#1b1b1b" />
              <rect x="36" y="6" width="56" height="12" rx="1.5" fill="#111" />
              <rect x="28" y="84" width="62" height="11" rx="1.5" fill="#111" />
              <circle cx="40" cy="26" r="3" fill="#ffcf6a" />
            </svg>
            {zonas.map((z) => (
              <button
                key={z.id}
                type="button"
                className={`tl-zona ${vistas.has(z.id) ? "tl-zona--vista" : ""} ${actual === z.id ? "tl-zona--actual" : ""}`}
                style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}
                onClick={() => tocar(z.id)}
                aria-label={P.partes.find((p) => p.id === z.id)?.nombre}
              >
                {z.label}
              </button>
            ))}
          </div>
          <div className="tl-info" aria-live="polite">
            {parte ? (
              <>
                <strong>{parte.nombre}</strong>
                <p>{parte.texto}</p>
              </>
            ) : (
              <p>👆</p>
            )}
            <small>{vistas.size} / {P.partes.length}</small>
          </div>
        </section>

        <section className="tl-panel">
          <h2 className="tl-sub">{P.circuito.titulo}</h2>
          <p>{P.circuito.texto}</p>
          <div className="tl-piezas" aria-disabled={!todas}>
            {piezas.map((p) => {
              const idx = P.circuito.orden.indexOf(p.id);
              const puesta = idx < paso;
              return (
                <button key={p.id} type="button" className={`tl-pieza ${puesta ? "tl-pieza--puesta" : ""}`} disabled={!todas || puesta} onClick={() => pieza(p.id)}>
                  {puesta ? `${idx + 1}. ` : ""}
                  {p.nombre}
                </button>
              );
            })}
          </div>
          {!todas && <p className="tl-aviso">Primero toca las 6 partes de la placa.</p>}
          {aviso && <p className={cerrado ? "tl-exito-linea" : "tl-aviso"} role="status">{aviso}</p>}
          <button
            type="button"
            className="tl-btn tl-btn--verde"
            disabled={!(todas && cerrado)}
            data-testid="continuar"
            onClick={() => onDone({ stars, hintsUsed: 0, elapsedSeconds: clock.elapsed() })}
          >
            {P.seguir} →
          </button>
        </section>
      </div>
    </div>
  );
}
