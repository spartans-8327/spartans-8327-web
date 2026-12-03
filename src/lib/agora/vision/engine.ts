// Motor de visión del curso del arbolito. TensorFlow.js, MobileNet y el KNN
// Classifier se cargan con import() dinámico SOLO cuando alguien entra a este
// curso y llega a un nivel con cámara — el resto del sitio nunca los
// descarga. Nada de lo que se procesa sale del navegador.
//
// Plan B: si MobileNet no se puede descargar (sin internet, red escolar que
// bloquea tfhub/kaggle...), se usa un "extractor sencillo" (miniatura de 16×16
// píxeles) para que el curso siga funcionando; el curso avisa que está en
// modo básico. El KNN es el mismo en ambos casos.

import type * as TF from "@tensorflow/tfjs";

export type FrameSource = HTMLVideoElement | HTMLCanvasElement;

export type VisionEngine = {
  /** true = MobileNet no cargó y se usa el extractor sencillo. */
  usingFallback: boolean;
  embed: (src: FrameSource) => Promise<Float32Array>;
  tf: typeof TF;
};

let enginePromise: Promise<VisionEngine> | null = null;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = window.setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => {
        window.clearTimeout(id);
        resolve(v);
      },
      (e) => {
        window.clearTimeout(id);
        reject(e);
      }
    );
  });
}

// Extractor sencillo (plan B): en vez de comparar píxeles crudos, mide la
// FORMA de lo que se ve — qué se separa del fondo, dónde está su centro, su
// silueta centrada y escalada y qué tan "picuda" es. Así sirve aunque el
// objeto cambie de lugar, de tamaño, de color o gire un poco.
const COLOR_WEIGHT = 4.0;

export function tinyEmbedding(src: FrameSource, scratch: HTMLCanvasElement): Float32Array {
  const N = 64;
  const G = 14;
  const RAYS = 16;
  scratch.width = N;
  scratch.height = N;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  const out = new Float32Array(G * G + RAYS + 1);
  out[out.length - 1] = 0.05; // evita un vector todo ceros (clase "nada")
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, N, N);
  const { data } = ctx.getImageData(0, 0, N, N);
  const px = (x: number, y: number) => {
    const k = (y * N + x) * 4;
    return [data[k], data[k + 1], data[k + 2]];
  };
  // Colores del fondo: se toman los píxeles del borde y se separan en los más
  // oscuros y los más claros (para fondos con rayas, por ejemplo).
  const border: number[][] = [];
  for (let i = 0; i < N; i++) for (const [x, y] of [[0, i], [N - 1, i], [i, 0], [i, N - 1]]) border.push(px(x, y));
  border.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));
  const medColor = (arr: number[][]) => {
    const m = arr[Math.floor(arr.length / 2)];
    return [m[0], m[1], m[2]];
  };
  const half = Math.floor(border.length / 2);
  const bgA = medColor(border.slice(0, half));
  const bgB = medColor(border.slice(half));
  // 1 = se parece al fondo, 0 = distinto.
  const near = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const [r, g, b] = px(x, y);
      const dA = Math.abs(r - bgA[0]) + Math.abs(g - bgA[1]) + Math.abs(b - bgA[2]);
      const dB = Math.abs(r - bgB[0]) + Math.abs(g - bgB[1]) + Math.abs(b - bgB[2]);
      near[y * N + x] = Math.min(dA, dB) > 90 ? 0 : 1;
    }
  }
  // El fondo es lo que se alcanza desde el borde pasando solo por píxeles
  // parecidos; todo lo demás (incluido el relleno claro de un objeto con
  // contorno oscuro) es el objeto.
  const isBg = new Uint8Array(N * N);
  const stack: number[] = [];
  for (let i = 0; i < N; i++) for (const k of [i, (N - 1) * N + i, i * N, i * N + N - 1]) if (near[k] && !isBg[k]) { isBg[k] = 1; stack.push(k); }
  while (stack.length) {
    const k = stack.pop() as number;
    const x = k % N;
    const y = (k - x) / N;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const nk = ny * N + nx;
      if (near[nk] && !isBg[nk]) { isBg[nk] = 1; stack.push(nk); }
    }
  }
  // Solo se conserva la mancha más grande (así las motitas del fondo no estorban).
  const label = new Int32Array(N * N);
  let bestId = 0;
  let bestSize = 0;
  let nextId = 1;
  for (let start = 0; start < N * N; start++) {
    if (isBg[start] || label[start]) continue;
    const id = nextId++;
    let size = 0;
    const st = [start];
    label[start] = id;
    while (st.length) {
      const k = st.pop() as number;
      size++;
      const x = k % N;
      const y = (k - x) / N;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const nk = ny * N + nx;
        if (!isBg[nk] && !label[nk]) {
          label[nk] = id;
          st.push(nk);
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      bestId = id;
    }
  }
  const mask = new Uint8Array(N * N);
  let area = 0;
  let sx = 0;
  let sy = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (label[y * N + x] === bestId && bestId) {
        mask[y * N + x] = 1;
        area++;
        sx += x;
        sy += y;
      }
    }
  }
  if (area < 12) return out;
  const cx = sx / area;
  const cy = sy / area;
  const s = Math.sqrt(area);
  const at = (x: number, y: number) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    return xi >= 0 && yi >= 0 && xi < N && yi < N ? mask[yi * N + xi] : 0;
  };
  // Silueta centrada y escalada (G×G).
  for (let gy = 0; gy < G; gy++) {
    for (let gx = 0; gx < G; gx++) {
      out[gy * G + gx] = at(cx + ((gx - (G - 1) / 2) / G) * s * 2.6, cy + ((gy - (G - 1) / 2) / G) * s * 2.6);
    }
  }
  // Radios del contorno, ordenados (no dependen del giro).
  const radii: number[] = [];
  for (let k = 0; k < RAYS; k++) {
    const ang = (k / RAYS) * Math.PI * 2;
    let rmax = 0;
    for (let r = 0; r < N; r += 0.5) {
      if (at(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r)) rmax = r;
    }
    radii.push(rmax / s);
  }
  radii.sort((a, b) => a - b);
  for (let k = 0; k < RAYS; k++) out[G * G + k] = radii[k];
  return out;
}

export function loadVisionEngine(onStatus?: (key: "tf" | "modelo" | "listo") => void): Promise<VisionEngine> {
  if (enginePromise) return enginePromise;
  enginePromise = (async () => {
    onStatus?.("tf");
    const tf = await import("@tensorflow/tfjs");
    try {
      await tf.setBackend("webgl");
    } catch {
      await tf.setBackend("cpu");
    }
    await tf.ready();

    onStatus?.("modelo");
    const scratch = document.createElement("canvas");
    try {
      const mobilenet = await import("@tensorflow-models/mobilenet");
      // Versión ligera: MobileNet v1 con alpha 0.25 (≈2 MB).
      const net = await withTimeout(mobilenet.load({ version: 1, alpha: 0.25 }), 20000);
      // Calentamiento: la primera inferencia compila los shaders.
      const warm = document.createElement("canvas");
      warm.width = 32;
      warm.height = 32;
      tf.dispose(net.infer(warm, true));
      onStatus?.("listo");
      return {
        usingFallback: false,
        tf,
        embed: async (src: FrameSource) => {
          const t = tf.tidy(() => net.infer(src, true));
          const data = (await t.data()) as Float32Array;
          t.dispose();
          return data;
        },
      } satisfies VisionEngine;
    } catch {
      onStatus?.("listo");
      return {
        usingFallback: true,
        tf,
        embed: async (src: FrameSource) => tinyEmbedding(src, scratch),
      } satisfies VisionEngine;
    }
  })();
  // Si la carga falla del todo (p. ej. sin red para el JS), se puede reintentar.
  enginePromise.catch(() => {
    enginePromise = null;
  });
  return enginePromise;
}
