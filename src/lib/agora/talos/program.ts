// Representación del programa de bloques de Talos y todo lo que se puede hacer
// con ella SIN depender de Blockly: contar bloques y generar el código C++ de
// Arduino. El programa es el JSON que guarda Blockly
// (Blockly.serialization.workspaces.save), así se prueba en Node y el
// simulador lo ejecuta directamente (sin eval).

export type BlockJson = {
  type: string;
  id?: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, { block?: BlockJson; shadow?: BlockJson }>;
  next?: { block?: BlockJson };
};

export type ProgramJson = {
  blocks?: { blocks?: BlockJson[] };
  variables?: { id: string; name: string }[];
};

/** Pines de los LED de colores (semáforo de Talos). */
export const LED_PINS: Record<string, number> = { rojo: 13, amarillo: 12, verde: 11 };
export const BUTTON_PIN = 2;
export const LIGHT_PIN = 0; // A0
export const BUZZER_PIN = 8;
export const SERVO_PIN = 6;

export function ledPin(color: unknown): number {
  return LED_PINS[String(color)] ?? 13;
}

export function ledName(pin: number): string {
  const f = Object.entries(LED_PINS).find(([, p]) => p === pin);
  return f ? f[0] : `pin ${pin}`;
}

/** Bloques que NO cuentan para el límite de estrellas (el de inicio y los números sueltos). */
const NO_CUENTAN = new Set(["al_iniciar", "math_number"]);

export function rootBlock(program: ProgramJson): BlockJson | null {
  const blocks = program.blocks?.blocks ?? [];
  return blocks.find((b) => b.type === "al_iniciar") ?? null;
}

/** Recorre la sentencia siguiente y las entradas, llamando a fn por cada bloque. */
export function walk(block: BlockJson | undefined, fn: (b: BlockJson) => void) {
  let cur = block;
  while (cur) {
    fn(cur);
    for (const input of Object.values(cur.inputs ?? {})) {
      walk(input.block ?? input.shadow, fn);
    }
    cur = cur.next?.block;
  }
}

export function countBlocks(program: ProgramJson): number {
  const root = rootBlock(program);
  let n = 0;
  walk(root?.inputs?.DO?.block, (b) => {
    if (!NO_CUENTAN.has(b.type)) n++;
  });
  return n;
}

export function usesBlock(program: ProgramJson, type: string): boolean {
  const root = rootBlock(program);
  let found = false;
  walk(root?.inputs?.DO?.block, (b) => {
    if (b.type === type) found = true;
  });
  return found;
}

// ---------- C++ ----------

function varName(program: ProgramJson, id: unknown): string {
  const v = program.variables?.find((x) => x.id === (id as { id?: string })?.id || x.id === id);
  const raw = v?.name ?? "valor";
  const clean = raw.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9_]/g, "_");
  return /^[0-9]/.test(clean) ? `v_${clean}` : clean || "valor";
}

const OPS: Record<string, string> = { LT: "<", GT: ">", LTE: "<=", GTE: ">=", EQ: "==", NEQ: "!=" };

function expr(program: ProgramJson, b: BlockJson | undefined): string {
  if (!b) return "0";
  switch (b.type) {
    case "math_number":
      return String(b.fields?.NUM ?? 0);
    case "boton_presionado":
      return `digitalRead(${BUTTON_PIN}) == HIGH`;
    case "leer_luz":
      return `analogRead(A${LIGHT_PIN})`;
    case "comparar": {
      const a = expr(program, b.inputs?.A?.block ?? b.inputs?.A?.shadow);
      const c = expr(program, b.inputs?.B?.block ?? b.inputs?.B?.shadow);
      return `${a} ${OPS[String(b.fields?.OP)] ?? "<"} ${c}`;
    }
    case "variables_get":
      return varName(program, b.fields?.VAR);
    case "math_arithmetic": {
      const op = { ADD: "+", MINUS: "-", MULTIPLY: "*", DIVIDE: "/" }[String(b.fields?.OP)] ?? "+";
      const a = expr(program, b.inputs?.A?.block ?? b.inputs?.A?.shadow);
      const c = expr(program, b.inputs?.B?.block ?? b.inputs?.B?.shadow);
      return `(${a} ${op} ${c})`;
    }
    default:
      return "0";
  }
}

function stmts(program: ProgramJson, first: BlockJson | undefined, indent: string, ctx: Ctx): string[] {
  const out: string[] = [];
  let b = first;
  while (b) {
    out.push(...stmt(program, b, indent, ctx));
    b = b.next?.block;
  }
  return out;
}

type Ctx = { outputs: Set<number>; inputs: Set<number>; usesServo: boolean; usesTone: boolean; vars: Set<string> };

function stmt(program: ProgramJson, b: BlockJson, i: string, ctx: Ctx): string[] {
  const body = (name: string) => stmts(program, b.inputs?.[name]?.block, i + "  ", ctx);
  switch (b.type) {
    case "encender_led":
    case "apagar_led": {
      const pin = ledPin(b.fields?.COLOR);
      ctx.outputs.add(pin);
      return [`${i}digitalWrite(${pin}, ${b.type === "encender_led" ? "HIGH" : "LOW"});  // LED ${b.fields?.COLOR}`];
    }
    case "encender_pin":
    case "apagar_pin": {
      const pin = Number(b.fields?.PIN ?? 13);
      ctx.outputs.add(pin);
      return [`${i}digitalWrite(${pin}, ${b.type === "encender_pin" ? "HIGH" : "LOW"});`];
    }
    case "esperar_s": {
      const ms = Math.round(Number(b.fields?.SEG ?? 1) * 1000);
      return [`${i}delay(${ms});  // ${Number(b.fields?.SEG ?? 1)} s`];
    }
    case "repetir_n":
      return [`${i}for (int i = 0; i < ${Number(b.fields?.N ?? 1)}; i++) {`, ...body("DO"), `${i}}`];
    case "por_siempre":
      return [`${i}while (true) {`, ...body("DO"), `${i}}`];
    case "si_sino": {
      const cond = expr(program, b.inputs?.COND?.block);
      const lines = [`${i}if (${cond}) {`, ...body("THEN")];
      if (b.inputs?.ELSE?.block) lines.push(`${i}} else {`, ...body("ELSE"));
      lines.push(`${i}}`);
      return lines;
    }
    case "tono": {
      ctx.outputs.add(BUZZER_PIN);
      ctx.usesTone = true;
      const f = expr(program, b.inputs?.FREQ?.block ?? b.inputs?.FREQ?.shadow);
      const ms = Number(b.fields?.MS ?? 300);
      return [`${i}tone(${BUZZER_PIN}, ${f}, ${ms});`, `${i}delay(${ms});`];
    }
    case "servo_mover": {
      ctx.usesServo = true;
      return [`${i}servo.write(${expr(program, b.inputs?.ANG?.block ?? b.inputs?.ANG?.shadow)});`];
    }
    case "variables_set": {
      const name = varName(program, b.fields?.VAR);
      ctx.vars.add(name);
      return [`${i}${name} = ${expr(program, b.inputs?.VALUE?.block ?? b.inputs?.VALUE?.shadow)};`];
    }
    case "math_change": {
      const name = varName(program, b.fields?.VAR);
      ctx.vars.add(name);
      return [`${i}${name} += ${expr(program, b.inputs?.DELTA?.block ?? b.inputs?.DELTA?.shadow)};`];
    }
    default:
      return [`${i}// (bloque no soportado: ${b.type})`];
  }
}

function scanInputs(program: ProgramJson, root: BlockJson | undefined, ctx: Ctx) {
  walk(root, (b) => {
    if (b.type === "boton_presionado") ctx.inputs.add(BUTTON_PIN);
  });
}

/** Genera un programa Arduino (C++) completo a partir del programa de bloques. */
export function generateCpp(program: ProgramJson): string {
  const root = rootBlock(program);
  const ctx: Ctx = { outputs: new Set(), inputs: new Set(), usesServo: false, usesTone: false, vars: new Set() };
  const top: BlockJson[] = [];
  let b = root?.inputs?.DO?.block;
  while (b) {
    top.push(b);
    b = b.next?.block;
  }
  const loopIdx = top.findIndex((x) => x.type === "por_siempre");
  const setupBlocks = loopIdx === -1 ? top : top.slice(0, loopIdx);
  const loopBlock = loopIdx === -1 ? undefined : top[loopIdx];

  const setupBody = setupBlocks.flatMap((x) => stmt(program, x, "  ", ctx));
  const loopBody = loopBlock ? stmts(program, loopBlock.inputs?.DO?.block, "  ", ctx) : [];
  scanInputs(program, root?.inputs?.DO?.block, ctx);
  // variables declaradas (aunque solo se lean)
  walk(root?.inputs?.DO?.block, (x) => {
    if (x.type === "variables_get") ctx.vars.add(varName(program, x.fields?.VAR));
  });

  const head: string[] = ["// Programa de Talos — generado por Ágora Spartans", ""];
  if (ctx.usesServo) head.push("#include <Servo.h>", "", "Servo servo;");
  for (const v of [...ctx.vars]) head.push(`int ${v} = 0;`);
  if (ctx.usesServo || ctx.vars.size) head.push("");

  const setup: string[] = ["void setup() {"];
  for (const p of [...ctx.outputs].sort((x, y) => x - y)) setup.push(`  pinMode(${p}, OUTPUT);`);
  for (const p of [...ctx.inputs].sort((x, y) => x - y)) setup.push(`  pinMode(${p}, INPUT);`);
  if (ctx.usesServo) setup.push(`  servo.attach(${SERVO_PIN});`);
  setup.push(...setupBody, "}");

  const loop: string[] = ["", "void loop() {", ...loopBody, "}"];
  return [...head, ...setup, ...loop, ""].join("\n");
}
