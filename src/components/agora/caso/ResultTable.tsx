"use client";

import { CASO } from "@/lib/agora/content/caso";
import type { RunOutcome } from "@/lib/agora/caso/db";

const MAX = 60;

export default function ResultTable({ outcome }: { outcome: RunOutcome | null }) {
  const T = CASO.terminal;
  if (!outcome) return <p className="cs-vacio">{T.ejecutaPrimero}</p>;
  if (!outcome.ok) return <p className="cs-error" role="alert">{outcome.error}</p>;
  if (!outcome.columns.length) return <p className="cs-vacio">{T.sinFilas}</p>;
  const rows = outcome.values.slice(0, MAX);
  return (
    <div>
      <p className="cs-meta" data-testid="filas">{T.filas(outcome.values.length, outcome.ms)}{outcome.values.length > MAX ? ` · se muestran ${MAX}` : ""}</p>
      <div className="cs-tabla-caja" tabIndex={0}>
        <table className="cs-tabla">
          <thead>
            <tr>{outcome.columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (v === null ? <td key={j} className="cs-null">NULL</td> : <td key={j}>{String(v)}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
