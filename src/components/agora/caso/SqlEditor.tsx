"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

type Props = {
  initial: string;
  onChange: (text: string) => void;
  onRun: () => void;
  label: string;
};

export type SqlEditorHandle = {
  /** Inserta texto en la posición del cursor (o reemplaza la selección) y regresa el foco al editor. */
  insertText: (text: string) => void;
};

declare global {
  interface Window {
    __casoSetSql?: (text: string) => void;
  }
}

// Editor de SQL con colores (CodeMirror 6). Se carga solo dentro del curso con
// import() dinámico. El padre lo remonta con `key` en cada paso.
const SqlEditor = forwardRef<SqlEditorHandle, Props>(function SqlEditor({ initial, onChange, onRun, label }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<import("@codemirror/view").EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  useEffect(() => {
    onChangeRef.current = onChange;
    onRunRef.current = onRun;
  });

  useImperativeHandle(
    ref,
    () => ({
      insertText(text: string) {
        const view = viewRef.current;
        if (!view) return;
        const { from, to } = view.state.selection.main;
        view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
        view.focus();
      },
    }),
    []
  );

  useEffect(() => {
    let disposed = false;
    (async () => {
      const [{ EditorView, keymap }, { basicSetup }, { sql, SQLite }, { Prec }] = await Promise.all([
        import("@codemirror/view"),
        import("codemirror"),
        import("@codemirror/lang-sql"),
        import("@codemirror/state"),
      ]);
      if (disposed || !host.current) return;
      const view = new EditorView({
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
      viewRef.current = view;
      onChangeRef.current(initial);
      // Solo para pruebas automáticas; el empaquetador lo elimina en producción.
      if (process.env.NODE_ENV !== "production") {
        window.__casoSetSql = (text) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
      }
    })();
    return () => {
      disposed = true;
      viewRef.current?.destroy();
      viewRef.current = null;
      if (process.env.NODE_ENV !== "production") window.__casoSetSql = undefined;
    };
    // Se crea una vez por paso (el padre lo remonta con key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="cs-editor" />;
});

export default SqlEditor;
