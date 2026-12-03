"use client";

import { useEffect, useRef, useState } from "react";
import { BLOCK_DEFS } from "@/lib/agora/talos/blocks";
import type { ProgramJson } from "@/lib/agora/talos/program";

type Props = {
  toolbox: object;
  withVariable?: boolean;
  onChange: (program: ProgramJson) => void;
  /** Bloques de ayuda al azar para la pista visual: no se usa; se deja el espacio vacío. */
  label: string;
};

declare global {
  interface Window {
    __talosLoad?: (state: unknown) => void;
  }
}

let defined = false;

// Editor de bloques (Blockly). Se carga SOLO dentro del curso de Talos con
// import() dinámico, así el resto del sitio nunca lo descarga.
export default function BlocklyEditor({ toolbox, withVariable, onChange, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onChange);
  const [ready, setReady] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const clearRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    cb.current = onChange;
  });

  useEffect(() => {
    let disposed = false;
    let ws: import("blockly").WorkspaceSvg | null = null;
    let ro: ResizeObserver | null = null;
    (async () => {
      const Blockly = await import("blockly");
      const es = await import("blockly/msg/es");
      if (disposed || !host.current) return;
      Blockly.setLocale(es as unknown as Record<string, string>);
      if (!defined) {
        Blockly.defineBlocksWithJsonArray(BLOCK_DEFS);
        defined = true;
      }
      // En pantallas angostas la caja de bloques fija taparía el área de
      // trabajo: se usa una categoría que se abre al tocarla y se cierra sola.
      const narrow = window.innerWidth < 560;
      const tb = toolbox as { contents: unknown[] };
      const toolboxDef = narrow
        ? { kind: "categoryToolbox", contents: [{ kind: "category", name: "Bloques", colour: "#a8432a", contents: tb.contents }] }
        : toolbox;
      ws = Blockly.inject(host.current, {
        toolbox: toolboxDef as never,
        media: "/agora/blockly-media/",
        renderer: "zelos",
        trashcan: true,
        zoom: { controls: true, wheel: false, startScale: 0.9, maxScale: 1.6, minScale: 0.5 },
        move: { scrollbars: true, drag: true, wheel: true },
        sounds: false,
      });
      // Solo para pruebas automáticas; el empaquetador lo elimina en producción.
      if (process.env.NODE_ENV !== "production") {
        const w = ws;
        window.__talosLoad = (state) => Blockly.serialization.workspaces.load(state as never, w);
      }
      if (withVariable) ws.getVariableMap().createVariable("nota");
      Blockly.serialization.workspaces.load(
        { blocks: { languageVersion: 0, blocks: [{ type: "al_iniciar", x: 8, y: 24, deletable: false, movable: false }] } },
        ws
      );
      // «Limpiar»: deja solo «al iniciar Talos». Va en un grupo de eventos
      // para poder deshacerlo de una vez con Ctrl+Z.
      const w2 = ws;
      clearRef.current = () => {
        Blockly.Events.setGroup(true);
        for (const b of w2.getTopBlocks(false)) {
          if (b.type === "al_iniciar") b.getInputTargetBlock("DO")?.dispose(true);
          else b.dispose(true);
        }
        Blockly.Events.setGroup(false);
      };
      ws.addChangeListener((e: { isUiEvent?: boolean }) => {
        if (e.isUiEvent) return;
        cb.current(Blockly.serialization.workspaces.save(ws!) as ProgramJson);
      });
      cb.current(Blockly.serialization.workspaces.save(ws) as ProgramJson);
      ro = new ResizeObserver(() => ws && Blockly.svgResize(ws));
      ro.observe(host.current);
      setReady(true);
    })();
    return () => {
      disposed = true;
      ro?.disconnect();
      ws?.dispose();
    };
    // El editor se crea una vez por nivel (el padre lo remonta con key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="tl-editor" role="group" aria-label={label}>
      <div ref={host} className="tl-editor__host" />
      {!ready && <p className="tl-editor__cargando">…</p>}
      {ready && (
        <button
          type="button"
          className="tl-editor__limpiar"
          onClick={() => {
            if (!confirmar) {
              setConfirmar(true);
              window.setTimeout(() => setConfirmar(false), 3000);
              return;
            }
            clearRef.current();
            setConfirmar(false);
          }}
        >
          {confirmar ? "¿Seguro? Toca otra vez" : "Limpiar"}
        </button>
      )}
    </div>
  );
}
