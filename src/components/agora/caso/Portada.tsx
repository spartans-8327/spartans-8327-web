"use client";

import { useState } from "react";
import { CASO } from "@/lib/agora/content/caso";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { COURSES } from "@/lib/agora/catalog";
import BackToSiteLink from "@/components/agora/BackToSiteLink";

// Portada (diseño CasoPortada): tablero de corcho con notas y el sello de caso abierto.
export default function Portada({ onPlay }: { onPlay: () => void }) {
  const P = CASO.portada;
  const { progress } = useAgoraProgress();
  const [como, setComo] = useState(false);
  const hechas = COURSES.caso.levels.filter((l) => progress.courses.caso.levels[l.id]).length;
  return (
    <div className="agora__pantalla cs-portada">
      <div className="cs-portada__volver"><BackToSiteLink /></div>
      <div className="cs-portada__notas" aria-hidden="true">
        <span className="cs-post cs-post--a">¿Testigo?</span>
        <span className="cs-post cs-post--b">? Sospechoso</span>
        <span className="cs-post cs-post--c">Gafete azul</span>
        <span className="cs-post cs-post--d">Cámara 3 sin señal</span>
        <span className="cs-post cs-post--e">Pit 3</span>
      </div>
      <div className="cs-portada__centro">
        <p className="cs-portada__ficha">{P.ficha}</p>
        <p className="cs-portada__expediente">EXPEDIENTE</p>
        <h1 className="cs-portada__num">8327</h1>
        <p className="cs-portada__sub">{CASO.subtitulo.toUpperCase()}</p>
        <span className="cs-sello">{P.sello}</span>
        <p className="cs-portada__texto">{P.texto}</p>
        <div className="cs-portada__botones">
          <button type="button" className="cs-btn cs-btn--grande cs-btn--verde" onClick={onPlay}>{P.abrir}</button>
          <button type="button" className="cs-btn cs-btn--grande cs-btn--claro" onClick={() => setComo(true)}>{P.como}</button>
        </div>
        <p className="cs-portada__rango">{P.rango(hechas)}</p>
        <p className="cs-portada__detalle">{P.detalle}</p>
      </div>
      {como && (
        <div className="cs-modal" role="dialog" aria-modal="true" aria-label={P.comoTitulo}>
          <div className="cs-modal__caja">
            <h2>{P.comoTitulo}</h2>
            <ol>{P.comoPasos.map((p) => <li key={p}>{p}</li>)}</ol>
            <button type="button" className="cs-btn cs-btn--verde" onClick={() => setComo(false)} autoFocus>{P.cerrar}</button>
          </div>
        </div>
      )}
    </div>
  );
}
