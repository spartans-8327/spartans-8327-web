// Misiones de Talos: texto, bloques disponibles, prueba del simulador y
// revisión de si se cumplió. Cada `check` mira SOLO el registro de eventos
// (qué pasó en cada pin y cuándo), nunca los bloques en sí — así hay varias
// soluciones válidas. Las estrellas dependen del número de bloques usados y
// de las pistas pedidas.

import { toolbox } from "./blocks";
import { LED_PINS, countBlocks, usesBlock, type ProgramJson } from "./program";
import { highIntervals, pinAt, servoAt, type InputStep, type SimEvent } from "./simulator";

export type TalosLevelId = "ojo" | "latido" | "senales" | "tacto" | "voz" | "vista" | "jefe";

export type CheckItem = { ok: boolean; text: string };
export type CheckResult = { ok: boolean; items: CheckItem[]; hint?: string };

export type TalosLevel = {
  id: TalosLevelId;
  titulo: string;
  meta: string;
  historia: string;
  mision: string[]; // checklist visible
  hefesto: string;
  pistas: string[];
  exito: string;
  toolbox: ReturnType<typeof toolbox>;
  variables?: boolean;
  durationMs: number;
  inputs: InputStep[];
  /** Controles manuales que se ofrecen en el simulador. */
  controles: { boton?: boolean; luz?: boolean };
  /** Umbrales de bloques para 3★ y 2★. */
  bloques: [number, number];
  /** Eventos mínimos esperados; si el programa no hace nada, se indica. */
  check: (events: SimEvent[], end: number, program: ProgramJson) => CheckResult;
};

const R = LED_PINS.rojo, A = LED_PINS.amarillo, V = LED_PINS.verde;

function res(items: CheckItem[], hint?: string): CheckResult {
  const ok = items.every((i) => i.ok);
  return { ok, items, hint: ok ? undefined : hint };
}

/** El pin estuvo en ALTO todo el rato entre a y b (con margen). */
function onDuring(ev: SimEvent[], pin: number, a: number, b: number) {
  for (let t = a; t <= b; t += 100) if (pinAt(ev, pin, t) !== 1) return false;
  return true;
}
function offDuring(ev: SimEvent[], pin: number, a: number, b: number) {
  for (let t = a; t <= b; t += 100) if (pinAt(ev, pin, t) !== 0) return false;
  return true;
}

export const LEVELS: Record<TalosLevelId, TalosLevel> = {
  ojo: {
    id: "ojo",
    titulo: "El ojo",
    meta: "Prende el LED del pin 13",
    historia: "Talos tiene un ojo de bronce sin luz. El LED rojo está conectado al pin 13: una salida digital.",
    mision: ["El LED rojo se enciende", "El LED rojo se queda encendido"],
    hefesto: "Arrastra el bloque «encender LED» dentro de «al iniciar Talos» y pulsa PROBAR.",
    pistas: ["Los bloques se encajan unos debajo de otros. Busca «encender LED» en la caja de la izquierda.", "Suelta el bloque justo debajo de «al iniciar Talos» hasta que haga clic."],
    exito: "¡Talos abrió el ojo! Un pin en ALTO (HIGH) manda 5 V al LED.",
    toolbox: toolbox(["led"]),
    durationMs: 2000,
    inputs: [],
    controles: {},
    bloques: [1, 2],
    check(ev, end) {
      const on = highIntervals(ev, R, end);
      return res(
        [
          { ok: on.length > 0, text: "El LED rojo se enciende" },
          { ok: on.some((i) => i.end >= end - 50), text: "El LED rojo se queda encendido" },
        ],
        "Usa «encender LED» con el color rojo y ponlo dentro de «al iniciar Talos»."
      );
    },
  },
  latido: {
    id: "latido",
    titulo: "El latido",
    meta: "El LED parpadea para siempre",
    historia: "Un corazón de bronce late: prende, espera, apaga, espera… y se repite.",
    mision: ["El LED rojo parpadea al menos 3 veces", "Cada encendido dura entre 0.3 y 2 segundos", "Cada apagado dura entre 0.3 y 2 segundos"],
    hefesto: "Sin «esperar», el LED parpadearía tan rápido que no lo verías. ¡Y mete todo en «por siempre»!",
    pistas: ["Orden del latido: encender, esperar, apagar, esperar.", "Pon esos cuatro bloques dentro de «por siempre»."],
    exito: "¡Talos tiene pulso! Eso es el loop(): código que se repite sin parar.",
    toolbox: toolbox(["led", "ledOff", "wait", "forever", "repeat"]),
    durationMs: 7000,
    inputs: [],
    controles: {},
    bloques: [5, 7],
    check(ev, end) {
      const on = highIntervals(ev, R, end);
      const closed = on.filter((i) => i.end < end - 20);
      const durOk = closed.length > 0 && closed.every((i) => i.end - i.start >= 300 && i.end - i.start <= 2000);
      let gapOk = closed.length > 1;
      for (let k = 1; k < on.length; k++) {
        const gap = on[k].start - on[k - 1].end;
        if (gap < 300 || gap > 2000) gapOk = false;
      }
      return res(
        [
          { ok: on.length >= 3, text: "El LED rojo parpadea al menos 3 veces" },
          { ok: durOk, text: "Cada encendido dura entre 0.3 y 2 segundos" },
          { ok: gapOk && on.length >= 3, text: "Cada apagado dura entre 0.3 y 2 segundos" },
        ],
        "Pon «esperar» entre encender y apagar, y todo dentro de «por siempre»."
      );
    },
  },
  senales: {
    id: "senales",
    titulo: "Las señales",
    meta: "Semáforo: verde, amarillo, rojo",
    historia: "Talos vigila el camino. Necesita un semáforo con los 3 LEDs, uno a la vez.",
    mision: ["Orden: verde → amarillo → rojo, y vuelve a empezar", "Solo un LED encendido a la vez", "El amarillo dura menos que el verde y el rojo"],
    hefesto: "Cada LED tiene su pin: rojo 13, amarillo 12, verde 11. Apaga uno antes de encender el siguiente.",
    pistas: ["Verde: encender verde, esperar, apagar verde. Luego amarillo y rojo igual.", "Todo el semáforo va dentro de «por siempre» para que se repita."],
    exito: "¡Semáforo listo! Varios pines, cada uno con su trabajo.",
    toolbox: toolbox(["led", "ledOff", "wait", "forever", "repeat"]),
    durationMs: 14000,
    inputs: [],
    controles: {},
    bloques: [10, 14],
    check(ev, end) {
      const colors: [number, number][] = [[V, 0], [A, 1], [R, 2]];
      const all: { pin: number; start: number; end: number }[] = [];
      for (const [pin] of colors) for (const i of highIntervals(ev, pin, end)) all.push({ pin, ...i });
      all.sort((a, b) => a.start - b.start);
      const order = [V, A, R];
      let orderOk = all.length >= 5;
      for (let k = 0; k < all.length; k++) if (all[k].pin !== order[(order.indexOf(all[0].pin) + k) % 3]) orderOk = false;
      if (all.length && all[0].pin !== V) orderOk = false;
      let single = true;
      for (let k = 1; k < all.length; k++) if (all[k].start < all[k - 1].end - 60) single = false;
      const avg = (pin: number) => {
        const c = all.filter((x) => x.pin === pin && x.end < end - 20);
        return c.length ? c.reduce((s, x) => s + x.end - x.start, 0) / c.length : 0;
      };
      const durOk = avg(A) > 0 && avg(A) < avg(V) && avg(A) < avg(R);
      return res(
        [
          { ok: orderOk, text: "Orden: verde → amarillo → rojo, y vuelve a empezar" },
          { ok: single && all.length > 0, text: "Solo un LED encendido a la vez" },
          { ok: durOk, text: "El amarillo dura menos que el verde y el rojo" },
        ],
        "Haz la secuencia verde, amarillo, rojo dentro de «por siempre» y apaga cada luz antes de la siguiente."
      );
    },
  },
  tacto: {
    id: "tacto",
    titulo: "El tacto",
    meta: "El LED obedece al botón",
    historia: "Talos siente tu mano. Mientras el botón esté presionado, el LED debe estar encendido; si lo sueltas, apagado.",
    mision: ["Con el botón presionado el LED está encendido", "Sin presionar, el LED está apagado"],
    hefesto: "Usa «si … entonces … si no» dentro de «por siempre» para preguntar una y otra vez: ¿está presionado el botón?",
    pistas: ["Pon el bloque «botón presionado» en el hueco del «si».", "Entonces: encender LED. Si no: apagar LED."],
    exito: "¡Talos siente! Una entrada digital lee 1 (presionado) o 0 (suelto).",
    toolbox: toolbox(["led", "ledOff", "forever", "ifelse", "button", "wait"]),
    durationMs: 8000,
    inputs: [
      { t: 2000, button: true },
      { t: 3600, button: false },
      { t: 5200, button: true },
      { t: 6200, button: false },
    ],
    controles: { boton: true },
    bloques: [7, 9],
    check(ev) {
      return res(
        [
          { ok: onDuring(ev, R, 2300, 3500) && onDuring(ev, R, 5500, 6100), text: "Con el botón presionado el LED está encendido" },
          { ok: offDuring(ev, R, 300, 1900) && offDuring(ev, R, 3900, 5100) && offDuring(ev, R, 6500, 7800), text: "Sin presionar, el LED está apagado" },
        ],
        "Dentro de «por siempre»: si «botón presionado» entonces encender LED, si no apagar LED."
      );
    },
  },
  voz: {
    id: "voz",
    titulo: "La voz",
    meta: "Do, Mi, Sol… dos veces",
    historia: "Talos canta con un buzzer. Cada nota es una frecuencia: Do = 262 Hz, Mi = 330 Hz, Sol = 392 Hz.",
    mision: ["Suenan Do, Mi, Sol (262, 330, 392 Hz) en ese orden", "La melodía se toca 2 veces seguidas", "Usaste «repetir» para no copiar bloques"],
    hefesto: "¿Copiar los mismos bloques dos veces? Mejor mete la melodía dentro de «repetir 2 veces».",
    pistas: ["Tres bloques «sonar nota» con 262, 330 y 392.", "Envuélvelos con «repetir 2 veces». También puedes guardar una nota en una variable."],
    exito: "¡Talos canta! Tono = frecuencia; repetir ahorra bloques (for).",
    toolbox: toolbox(["tone", "wait", "repeat", "num", "set", "change", "get"]),
    variables: true,
    durationMs: 6000,
    inputs: [],
    controles: {},
    bloques: [4, 6],
    check(ev, _end, program) {
      const tones = ev.filter((e): e is Extract<SimEvent, { type: "tone" }> => e.type === "tone").map((e) => e.freq);
      const want = [262, 330, 392, 262, 330, 392];
      const seq = want.every((f, i) => tones[i] === f);
      return res(
        [
          { ok: want.slice(0, 3).every((f, i) => tones[i] === f), text: "Suenan Do, Mi, Sol (262, 330, 392 Hz) en ese orden" },
          { ok: seq, text: "La melodía se toca 2 veces seguidas" },
          { ok: usesBlock(program, "repetir_n"), text: "Usaste «repetir» para no copiar bloques" },
        ],
        "Haz «sonar nota» con 262, 330 y 392 dentro de «repetir 2 veces»."
      );
    },
  },
  vista: {
    id: "vista",
    titulo: "La vista",
    meta: "Luz al oscurecer",
    historia: "El sensor de luz de Talos da un número: 0 es oscuridad total y 1023 mucha luz. Con menos de unos 400, es de noche.",
    mision: ["Con luz el LED está apagado", "Cuando oscurece el LED se enciende", "Cuando vuelve la luz se apaga"],
    hefesto: "Compara «nivel de luz» con un número (umbral). Mueve el deslizador para ver cómo cambia.",
    pistas: ["si (nivel de luz < 400) entonces encender LED, si no apagar LED.", "Todo dentro de «por siempre»."],
    exito: "¡Talos ve! Un sensor analógico lee valores de 0 a 1023 y tú pones el umbral.",
    toolbox: toolbox(["led", "ledOff", "forever", "ifelse", "light", "cmp", "wait"]),
    durationMs: 9000,
    inputs: [
      { t: 3000, light: 150 },
      { t: 6000, light: 800 },
    ],
    controles: { luz: true },
    bloques: [8, 11],
    check(ev) {
      return res(
        [
          { ok: offDuring(ev, R, 300, 2800), text: "Con luz el LED está apagado" },
          { ok: onDuring(ev, R, 3400, 5800), text: "Cuando oscurece el LED se enciende" },
          { ok: offDuring(ev, R, 6400, 8800), text: "Cuando vuelve la luz se apaga" },
        ],
        "Dentro de «por siempre»: si nivel de luz < 400 entonces encender LED, si no apagar LED."
      );
    },
  },
  jefe: {
    id: "jefe",
    titulo: "Jefe final: Talos vigila",
    meta: "Sensor + alarma + brazo",
    historia: "De noche Talos debe vigilar: LED rojo, alarma y brazo arriba. De día, todo apagado y el brazo abajo.",
    mision: ["Con luz: LED apagado, sin alarma, brazo a 0°", "De noche: LED rojo encendido", "De noche: suena la alarma", "De noche: el brazo sube a 90°", "Al volver la luz todo regresa a la calma"],
    hefesto: "Combina todo: un solo «si» con el sensor de luz decide qué entradas y salidas se activan.",
    pistas: ["si (luz < 400): encender LED, sonar nota, mover brazo a 90. Si no: apagar LED, mover brazo a 0.", "Cuida que el «si no» baje el brazo a 0° y apague el LED."],
    exito: "¡Talos vigila! Sensor, alarma y servo trabajando juntos: eso es un sistema embebido.",
    toolbox: toolbox(["led", "ledOff", "forever", "ifelse", "light", "cmp", "tone", "servo", "wait"]),
    durationMs: 11000,
    inputs: [
      { t: 3000, light: 150 },
      { t: 7000, light: 800 },
    ],
    controles: { luz: true },
    bloques: [14, 18],
    check(ev) {
      const toneAt = (a: number, b: number) => ev.some((e) => e.type === "tone" && e.t >= a && e.t <= b);
      return res(
        [
          { ok: offDuring(ev, R, 300, 2800) && !toneAt(0, 2800) && servoAt(ev, 2800) === 0, text: "Con luz: LED apagado, sin alarma, brazo a 0°" },
          { ok: onDuring(ev, R, 3400, 6800), text: "De noche: LED rojo encendido" },
          { ok: toneAt(3200, 6800), text: "De noche: suena la alarma" },
          { ok: servoAt(ev, 6800) === 90, text: "De noche: el brazo sube a 90°" },
          { ok: offDuring(ev, R, 7500, 10800) && !toneAt(7500, 11000) && servoAt(ev, 10800) === 0, text: "Al volver la luz todo regresa a la calma" },
        ],
        "Un «si» con nivel de luz < 400: LED + nota + brazo a 90. Y en «si no»: apagar LED y brazo a 0."
      );
    },
  },
};

export const LEVEL_ORDER: TalosLevelId[] = ["ojo", "latido", "senales", "tacto", "voz", "vista", "jefe"];

/** Estrellas según bloques usados y pistas. */
export function starsFor(level: TalosLevel, program: ProgramJson, hints: number): 1 | 2 | 3 {
  const n = countBlocks(program);
  const byBlocks = n <= level.bloques[0] ? 3 : n <= level.bloques[1] ? 2 : 1;
  const byHints = hints <= 0 ? 3 : hints === 1 ? 2 : 1;
  return Math.min(byBlocks, byHints) as 1 | 2 | 3;
}
