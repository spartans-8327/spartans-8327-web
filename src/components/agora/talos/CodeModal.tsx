"use client";

import { useEffect, useState } from "react";
import { TALOS } from "@/lib/agora/content/talos";

export default function CodeModal({ code, onClose }: { code: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="tl-modal" role="dialog" aria-modal="true" aria-label={TALOS.ui.codigoTitulo}>
      <div className="tl-modal__caja">
        <h2>{TALOS.ui.codigoTitulo}</h2>
        <p>{TALOS.ui.codigoNota}</p>
        <pre className="tl-codigo" tabIndex={0}>{code}</pre>
        <div className="tl-modal__acciones">
          <button
            type="button"
            className="tl-btn tl-btn--claro"
            onClick={() => {
              navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined);
            }}
          >
            {copied ? TALOS.ui.copiado : TALOS.ui.copiar}
          </button>
          <button type="button" className="tl-btn" onClick={onClose} autoFocus>
            {TALOS.ui.cerrar}
          </button>
        </div>
      </div>
    </div>
  );
}
