// "Entrenador" del arbolito: guarda los ejemplos (vectores + miniatura) y
// predice con el KNN Classifier de TensorFlow.js. Todo vive en memoria: al
// cerrar o recargar la página, las fotos desaparecen (promesa de privacidad).

import type { VisionEngine } from "./engine";

export type Example = {
  label: string;
  vec: Float32Array;
  /** Etiqueta de variedad del nivel 4 (p. ej. "otra-luz"). */
  tag?: string;
};

export type Prediction = { label: string; confidences: Record<string, number> };

type KnnLike = {
  addExample(t: unknown, label: string): void;
  predictClass(t: unknown, k?: number): Promise<{ label: string; confidences: Record<string, number> }>;
  clearAllClasses(): void;
  dispose?: () => void;
};

export class Trainer {
  examples: Example[] = [];
  private knn: KnnLike | null = null;
  private dirty = true;
  constructor(private engine: VisionEngine) {}

  add(label: string, vec: Float32Array, tag?: string) {
    this.examples.push({ label, vec, tag });
    this.dirty = true;
  }

  clearClass(label: string) {
    this.examples = this.examples.filter((e) => e.label !== label);
    this.dirty = true;
  }

  clearAll() {
    this.examples = [];
    this.dirty = true;
  }

  counts(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const e of this.examples) out[e.label] = (out[e.label] ?? 0) + 1;
    return out;
  }

  tagCounts(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const e of this.examples) if (e.tag) out[e.tag] = (out[e.tag] ?? 0) + 1;
    return out;
  }

  /** "Entrenar": (re)construye el KNN con TODOS los ejemplos guardados. */
  async train(labels?: string[]) {
    const { tf } = this.engine;
    const knnMod = await import("@tensorflow-models/knn-classifier");
    if (this.knn) {
      this.knn.clearAllClasses();
    } else {
      this.knn = knnMod.create() as unknown as KnnLike;
    }
    for (const e of this.examples) {
      if (labels && !labels.includes(e.label)) continue;
      const t = tf.tensor2d([Array.from(e.vec)]);
      this.knn.addExample(t, e.label);
      t.dispose();
    }
    this.dirty = false;
  }

  get isTrained() {
    return this.knn !== null && !this.dirty;
  }

  async predict(vec: Float32Array): Promise<Prediction | null> {
    if (!this.knn || this.examples.length === 0) return null;
    const { tf } = this.engine;
    const t = tf.tensor2d([Array.from(vec)]);
    try {
      const res = await this.knn.predictClass(t, Math.min(12, this.examples.length));
      return { label: res.label, confidences: res.confidences };
    } finally {
      t.dispose();
    }
  }
}
