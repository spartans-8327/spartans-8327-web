// Simulador de Arduino de Talos, propio y sin dependencias. Ejecuta el
// programa de bloques (JSON) con un intérprete asíncrono — sin eval — y lleva
// el estado de pines, buzzer, servo, botón y sensor de luz. Cada cambio queda
// en un registro de eventos con su tiempo virtual; las misiones se revisan
// sobre ese registro.

import { BUTTON_PIN, BUZZER_PIN, LED_PINS, LIGHT_PIN, ledPin, rootBlock, type BlockJson, type ProgramJson } from "./program";

export type SimEvent =
  | { t: number; type: "pin"; pin: number; value: 0 | 1 }
  | { t: number; type: "tone"; freq: number; ms: number }
  | { t: number; type: "servo"; angle: number }
  | { t: number; type: "input"; button: boolean; light: number };

export type InputStep = { t: number; button?: boolean; light?: number };

export type SimState = {
  pins: Record<number, 0 | 1>;
  button: boolean;
  light: number;
  servo: number;
  tone: number; // Hz sonando, 0 = silencio
  running: boolean;
  time: number; // ms virtuales
};

export class StopSignal extends Error {}

export type RunOptions = {
  program: ProgramJson;
  /** Pasos de entradas (botón/luz) con su tiempo virtual. */
  inputs?: InputStep[];
  /** Duración mínima de la prueba (ms virtuales); si el programa no termina, se corta aquí. */
  durationMs: number;
  /** Cuánto más rápido que el tiempo real (1, 2, 4). */
  speed: number;
  onUpdate?: (s: SimState) => void;
};

export type RunResult = { events: SimEvent[]; endTime: number; error?: string; finished: boolean };

const MAX_EVENTS = 4000;

export class Simulator {
  state: SimState = { pins: {}, button: false, light: 800, servo: 0, tone: 0, running: false, time: 0 };
  events: SimEvent[] = [];
  private startReal = 0;
  private speed = 1;
  private stopped = false;
  private timers = new Set<number>();
  private onUpdate?: (s: SimState) => void;
  private varValues: Record<string, number> = {};
  private program: ProgramJson = {};

  /** Tiempo virtual transcurrido (ms). */
  get time() {
    return this.now();
  }

  private now() {
    return Math.round((performance.now() - this.startReal) * this.speed);
  }

  private emit() {
    this.state = { ...this.state, pins: { ...this.state.pins }, time: this.now() };
    this.onUpdate?.(this.state);
  }

  private log(e: SimEvent) {
    if (this.events.length >= MAX_EVENTS) throw new Error("demasiados-cambios");
    this.events.push(e);
  }

  /** Cambia entradas a mano (botón / deslizador) mientras no hay prueba automática. */
  setInput(p: { button?: boolean; light?: number }) {
    if (p.button !== undefined) this.state.button = p.button;
    if (p.light !== undefined) this.state.light = p.light;
    if (this.state.running) this.log({ t: this.now(), type: "input", button: this.state.button, light: this.state.light });
    this.emit();
  }

  stop() {
    this.stopped = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.clear();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        if (this.stopped) reject(new StopSignal());
        else resolve();
      }, Math.max(0, ms / this.speed));
      this.timers.add(id);
    });
  }

  private async tick() {
    if (this.stopped) throw new StopSignal();
    await new Promise<void>((r) => {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        r();
      }, 4);
      this.timers.add(id);
    });
    if (this.stopped) throw new StopSignal();
  }

  async run(opts: RunOptions): Promise<RunResult> {
    this.stopped = false;
    this.speed = opts.speed;
    this.events = [];
    this.varValues = {};
    this.program = opts.program;
    this.onUpdate = opts.onUpdate;
    this.state = { pins: {}, button: false, light: 800, servo: 0, tone: 0, running: true, time: 0 };
    this.startReal = performance.now();
    this.log({ t: 0, type: "input", button: this.state.button, light: this.state.light });
    this.emit();

    // Entradas programadas.
    for (const step of opts.inputs ?? []) {
      const delay = step.t / this.speed;
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        if (this.stopped) return;
        this.setInput({ button: step.button, light: step.light });
      }, delay);
      this.timers.add(id);
    }

    let error: string | undefined;
    let finished = false;
    const root = rootBlock(opts.program);
    const hardStop = this.sleep(opts.durationMs).then(
      () => {
        this.stopped = true;
      },
      () => undefined
    );
    try {
      await Promise.race([this.execList(root?.inputs?.DO?.block).then(() => {
        finished = true;
      }), hardStop.then(() => { throw new StopSignal(); })]);
      // El programa terminó antes de tiempo: se espera a que pase la duración mínima.
      if (finished && !this.stopped) {
        const remaining = opts.durationMs - this.now();
        if (remaining > 0) await this.sleep(remaining).catch(() => undefined);
      }
    } catch (e) {
      if (!(e instanceof StopSignal)) error = (e as Error).message;
    }
    const endTime = Math.min(this.now(), opts.durationMs);
    this.stop();
    this.state = { ...this.state, running: false, tone: 0 };
    this.emit();
    return { events: this.events, endTime, error, finished };
  }

  // ---------- intérprete ----------

  private async execList(first: BlockJson | undefined) {
    let b = first;
    while (b) {
      await this.exec(b);
      b = b.next?.block;
    }
  }

  private setPin(pin: number, value: 0 | 1) {
    if (this.state.pins[pin] !== value) {
      this.state.pins[pin] = value;
      this.log({ t: this.now(), type: "pin", pin, value });
    }
    this.emit();
  }

  private async exec(b: BlockJson) {
    if (this.stopped) throw new StopSignal();
    switch (b.type) {
      case "encender_led":
        this.setPin(ledPin(b.fields?.COLOR), 1);
        break;
      case "apagar_led":
        this.setPin(ledPin(b.fields?.COLOR), 0);
        break;
      case "encender_pin":
        this.setPin(Number(b.fields?.PIN ?? 13), 1);
        break;
      case "apagar_pin":
        this.setPin(Number(b.fields?.PIN ?? 13), 0);
        break;
      case "esperar_s":
        await this.sleep(Number(b.fields?.SEG ?? 1) * 1000);
        break;
      case "repetir_n": {
        const n = Math.min(Number(b.fields?.N ?? 1), 1000);
        for (let k = 0; k < n; k++) {
          await this.execList(b.inputs?.DO?.block);
          await this.tick();
        }
        break;
      }
      case "por_siempre":
        for (;;) {
          await this.execList(b.inputs?.DO?.block);
          await this.tick();
        }
      case "si_sino": {
        const cond = this.val(b.inputs?.COND?.block);
        await this.execList(cond ? b.inputs?.THEN?.block : b.inputs?.ELSE?.block);
        break;
      }
      case "tono": {
        const f = Math.round(this.val(b.inputs?.FREQ?.block ?? b.inputs?.FREQ?.shadow));
        const ms = Number(b.fields?.MS ?? 300);
        this.state.tone = f;
        this.log({ t: this.now(), type: "tone", freq: f, ms });
        this.emit();
        await this.sleep(ms);
        this.state.tone = 0;
        this.emit();
        break;
      }
      case "servo_mover": {
        const a = Math.max(0, Math.min(180, Math.round(this.val(b.inputs?.ANG?.block ?? b.inputs?.ANG?.shadow))));
        this.state.servo = a;
        this.log({ t: this.now(), type: "servo", angle: a });
        this.emit();
        break;
      }
      case "variables_set":
        this.varValues[this.varKey(b.fields?.VAR)] = this.val(b.inputs?.VALUE?.block ?? b.inputs?.VALUE?.shadow);
        break;
      case "math_change": {
        const k = this.varKey(b.fields?.VAR);
        this.varValues[k] = (this.varValues[k] ?? 0) + this.val(b.inputs?.DELTA?.block ?? b.inputs?.DELTA?.shadow);
        break;
      }
      default:
        break;
    }
  }

  private varKey(v: unknown): string {
    const id = (v as { id?: string })?.id ?? String(v);
    return this.program.variables?.find((x) => x.id === id)?.name ?? id;
  }

  private val(b: BlockJson | undefined): number {
    if (!b) return 0;
    switch (b.type) {
      case "math_number":
        return Number(b.fields?.NUM ?? 0);
      case "boton_presionado":
        return this.state.button ? 1 : 0;
      case "leer_luz":
        return Math.round(this.state.light);
      case "comparar": {
        const a = this.val(b.inputs?.A?.block ?? b.inputs?.A?.shadow);
        const c = this.val(b.inputs?.B?.block ?? b.inputs?.B?.shadow);
        switch (String(b.fields?.OP)) {
          case "LT": return a < c ? 1 : 0;
          case "GT": return a > c ? 1 : 0;
          case "LTE": return a <= c ? 1 : 0;
          case "GTE": return a >= c ? 1 : 0;
          case "EQ": return a === c ? 1 : 0;
          default: return a !== c ? 1 : 0;
        }
      }
      case "variables_get":
        return this.varValues[this.varKey(b.fields?.VAR)] ?? 0;
      case "math_arithmetic": {
        const a = this.val(b.inputs?.A?.block ?? b.inputs?.A?.shadow);
        const c = this.val(b.inputs?.B?.block ?? b.inputs?.B?.shadow);
        switch (String(b.fields?.OP)) {
          case "MINUS": return a - c;
          case "MULTIPLY": return a * c;
          case "DIVIDE": return c === 0 ? 0 : a / c;
          default: return a + c;
        }
      }
      default:
        return 0;
    }
  }
}

export { BUTTON_PIN, BUZZER_PIN, LED_PINS, LIGHT_PIN };

// ---------- utilidades para revisar misiones ----------

export type Interval = { start: number; end: number };

/** Intervalos en los que un pin estuvo en ALTO. */
export function highIntervals(events: SimEvent[], pin: number, endTime: number): Interval[] {
  const out: Interval[] = [];
  let start: number | null = null;
  for (const e of events) {
    if (e.type !== "pin" || e.pin !== pin) continue;
    if (e.value === 1 && start === null) start = e.t;
    if (e.value === 0 && start !== null) {
      out.push({ start, end: e.t });
      start = null;
    }
  }
  if (start !== null) out.push({ start, end: endTime });
  return out;
}

export function pinAt(events: SimEvent[], pin: number, t: number): 0 | 1 {
  let v: 0 | 1 = 0;
  for (const e of events) {
    if (e.t > t) break;
    if (e.type === "pin" && e.pin === pin) v = e.value;
  }
  return v;
}

export function servoAt(events: SimEvent[], t: number): number {
  let v = 0;
  for (const e of events) {
    if (e.t > t) break;
    if (e.type === "servo") v = e.angle;
  }
  return v;
}

export function toneActiveAt(events: SimEvent[], t: number): boolean {
  return events.some((e) => e.type === "tone" && e.t <= t && t <= e.t + e.ms + 40);
}
