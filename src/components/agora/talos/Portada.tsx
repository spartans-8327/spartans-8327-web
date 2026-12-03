"use client";

import Image from "next/image";
import { TALOS } from "@/lib/agora/content/talos";
import BackToSiteLink from "@/components/agora/BackToSiteLink";

export default function Portada({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="agora__pantalla tl-portada">
      <div className="tl-portada__volver">
        <BackToSiteLink />
      </div>
      <div className="tl-portada__contenido">
        <Image src="/agora/personajes/talos-dormido.svg" alt="Talos, el robot de bronce, dormido" width={260} height={260} priority className="tl-portada__talos" />
        <div>
          <p className="tl-portada__sub">{TALOS.portada.sub}</p>
          <h1>{TALOS.nombre}</h1>
          <p className="tl-portada__texto">{TALOS.portada.historia}</p>
          <button type="button" className="tl-btn tl-btn--verde tl-btn--grande" onClick={onPlay}>
            {TALOS.portada.jugar}
          </button>
          <p className="tl-portada__detalle">{TALOS.portada.detalle}</p>
        </div>
      </div>
    </div>
  );
}
