import data from "./niveles.json";

export type CasoTarea = {
  mision: string;
  referencia: string;
  ordenado?: boolean;
  requiere: string[];
  inicio: string;
  ayudas: string[];
  incorrectas: string[];
  filas: number;
  exito: string;
};

export type CasoNivel = {
  titulo: string;
  meta: string;
  bit: string;
  manual: { titulo: string; texto: string; ejemplo: string };
  pista: { titulo: string; texto: string };
  tareas: CasoTarea[];
};

export const NIVELES = data as unknown as Record<string, CasoNivel>;

/**
 * Las "pistas" reales del caso (Caso 0 es solo exploración; Acusación y el
 * Bonus no son pistas). Única fuente de verdad del total — la portada, el
 * modal «Cómo se juega» y el tablero cuentan todos a partir de esta lista
 * para que nunca salgan números distintos entre sí.
 */
export const PISTA_IDS = ["reporte", "testigos", "gafetes", "patron", "cruzar-pistas"] as const;

/** Nombre legible de una palabra clave exigida (viene como expresión regular). */
export function etiquetaRequisito(r: string): string {
  return r.replace(/\\s\+/g, " ").replace(/\\b/g, "").replace(/\\\(\\s\*SELECT/g, "(SELECT").replace(/\\/g, "");
}
