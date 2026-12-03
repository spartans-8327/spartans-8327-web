// Dibujos propios (hechos con canvas, sin imágenes de internet) para el modo
// sin cámara del curso "El arbolito que aprendió a ver": estrellas, esferas
// y campanas navideñas, más "nada" (solo fondo) y "raro" (un objeto que NO es
// ninguna señal, para practicar falsas alarmas). Cada llamada produce una
// variante distinta (posición, tamaño, giro, color y fondo al azar).

export type SignalId = "estrella" | "esfera" | "campana" | "nada";
export type CardKind = SignalId | "raro";
/** Estilo de fondo/luz. "dia" es el normal; los demás son los "nuevos" del nivel 4. */
export type CardStyle = "dia" | "noche" | "rayas" | "calido";

export const NEW_STYLES: CardStyle[] = ["noche", "rayas", "calido"];
export const FRAME_SIZE = 160;

export function makeRng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OBJ_COLORS = ["#ffd23f", "#ff5a4d", "#3ec5ff", "#ff8ab0", "#7dff9a", "#f4f4f4"];

function drawBackground(ctx: CanvasRenderingContext2D, style: CardStyle, rnd: () => number) {
  const w = FRAME_SIZE;
  if (style === "dia") {
    const g = ctx.createLinearGradient(0, 0, 0, w);
    g.addColorStop(0, "#cfe8ff");
    g.addColorStop(1, "#eaf4ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  } else if (style === "noche") {
    ctx.fillStyle = "#0e1636";
    ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 14; i++) ctx.fillRect(rnd() * w, rnd() * w, 2, 2);
  } else if (style === "rayas") {
    ctx.fillStyle = "#f3e7c9";
    ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = "#c0392b";
    for (let x = -w; x < w * 2; x += 22) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.transform(1, 0, 0.5, 1, 0, 0);
      ctx.fillRect(0, 0, 9, w);
      ctx.restore();
    }
  } else {
    // "calido": luz de foco anaranjada, casi uniforme.
    const g = ctx.createLinearGradient(0, 0, w, w);
    g.addColorStop(0, "#f0a35c");
    g.addColorStop(1, "#c8642e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  }
}

function starPath(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
}

function drawObject(ctx: CanvasRenderingContext2D, kind: CardKind, rnd: () => number) {
  const w = FRAME_SIZE;
  const color = OBJ_COLORS[Math.floor(rnd() * OBJ_COLORS.length)];
  const scale = 0.75 + rnd() * 0.45;
  ctx.save();
  ctx.translate(w / 2 + (rnd() - 0.5) * 36, w / 2 + (rnd() - 0.5) * 30);
  ctx.rotate((rnd() - 0.5) * 0.7);
  ctx.scale(scale, scale);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#0b1430";
  ctx.fillStyle = color;
  if (kind === "estrella") {
    starPath(ctx, 52);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "esfera") {
    ctx.beginPath();
    ctx.arc(0, 6, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e8c35a";
    ctx.fillRect(-9, -42, 18, 11);
    ctx.strokeRect(-9, -42, 18, 11);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath();
    ctx.ellipse(-14, -10, 10, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "campana") {
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.bezierCurveTo(-14, -52, 14, -52, 14, -34);
    ctx.bezierCurveTo(30, -26, 30, 14, 44, 30);
    ctx.lineTo(-44, 30);
    ctx.bezierCurveTo(-30, 14, -30, -26, -14, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e8c35a";
    ctx.beginPath();
    ctx.arc(0, 38, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "raro") {
    // Objeto que NO es una señal: un cubo gris con una cruz.
    ctx.fillStyle = "#8a8f9c";
    ctx.fillRect(-38, -30, 76, 60);
    ctx.strokeRect(-38, -30, 76, 60);
    ctx.beginPath();
    ctx.moveTo(-38, -30);
    ctx.lineTo(38, 30);
    ctx.moveTo(38, -30);
    ctx.lineTo(-38, 30);
    ctx.stroke();
  }
  ctx.restore();
}

/** Dibuja UNA variante de `kind` en el canvas (160×160). `seed` hace repetible la variante. */
export function drawCard(canvas: HTMLCanvasElement, kind: CardKind, seed: number, style: CardStyle = "dia") {
  canvas.width = FRAME_SIZE;
  canvas.height = FRAME_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rnd = makeRng(seed);
  drawBackground(ctx, style, rnd);
  if (kind !== "nada") drawObject(ctx, kind, rnd);
  else {
    // "Nada": solo fondo con un par de motitas para que cada foto sea distinta.
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < 4; i++) ctx.fillRect(rnd() * FRAME_SIZE, rnd() * FRAME_SIZE, 3, 3);
  }
}

export function makeCardCanvas(kind: CardKind, seed: number, style: CardStyle = "dia"): HTMLCanvasElement {
  const c = document.createElement("canvas");
  drawCard(c, kind, seed, style);
  return c;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000);
}

export type TrayCard = { kind: CardKind; seed: number; style: CardStyle };

/** Arma una bandeja de cartas al azar (mezclando tipos y estilos). */
export function makeTray(kinds: CardKind[], styles: CardStyle[], count: number): TrayCard[] {
  const out: TrayCard[] = [];
  for (let i = 0; i < count; i++) out.push({ kind: kinds[i % kinds.length], seed: randomSeed(), style: styles[i % styles.length] });
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
