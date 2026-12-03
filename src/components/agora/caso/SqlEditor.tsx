"use client";

import { useEffect, useRef } from "react";

type Props = {
  initial: string;
  onChange: (text: string) => void;
  onRun: () => void;
  label: string;
};

declare global {
  interface Window {
    __casoSetSql?: (text: string) => void;
  }
}

// Editor de SQL con colores (CodeMirror 6). Se carga solo dentro del curso con
// import() dinámico. El padre lo remonta con `key` en cada paso.
export default function SqlEditor({ initial, onChange, onRun, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  useEffect(() => {
    onChangeRef.current = onChange;
    onRunRef.current = onRun;
  });

  useEffect(() => {
    let view: import("@codemirror/view").EditorView | null = null;
    let disposed = false;
    (async () => {
      const [{ EditorView, keymap }, { basicSetup }, { sql, SQLite }, { Prec }] = await Promise.all([
        import("@codemirror/view"),
        import("codemirror"),
        import("@codemirror/lang-sql"),
        import("@codemirror/state"),
      ]);
      if (disposed || !host.current) return;
      view = new EditorView({
        parent: host.current,
        doc: initial,
        extensions: [
          basicSetup,
          sql({ dialect: SQLite }),
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (onRunRef.current(), true) }])),
          EditorView.contentAttributes.of({ "aria-label": label, autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
          EditorView.theme({
            "&": { fontSize: "16px", backgroundColor: "#fffdf5", color: "#1a0c2e" },
            ".cm-content": { fontFamily: "var(--ag-f-terminal), ui-monospace, Menlo, Consolas, monospace", minHeight: "112px", padding: "8px 0" },
            ".cm-gutters": { backgroundColor: "#ece8f4", color: "#6a5a9a", border: "none" },
            "&.cm-focused": { outline: "3px solid #ffd23f" },
            ".cm-scroller": { overflow: "auto", maxHeight: "260px" },
          }),
        ],
      });
      onChangeRef.current(initial);
      // Solo para pruebas automáticas; el empaquetador lo elimina en producción.
      if (process.env.NODE_ENV !== "production") {
        window.__casoSetSql = (text) => view?.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
      }
    })();
    return () => {
      disposed = true;
      view?.destroy();
      if (process.env.NODE_ENV !== "production") window.__casoSetSql = undefined;
    };
    // Se crea una vez por paso (el padre lo remonta con key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="cs-editor" />;
}
