// Definiciones de los bloques de Talos (JSON de Blockly) y cajas de herramientas
// por nivel. Los textos están en español; los colores siguen la paleta de Ágora.

export const BLOCK_DEFS = [
  { type: "al_iniciar", message0: "al iniciar Talos %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: 40, tooltip: "Aquí empieza el programa", deletable: false, movable: false },
  { type: "encender_led", message0: "encender LED %1", args0: [{ type: "field_dropdown", name: "COLOR", options: [["rojo", "rojo"], ["amarillo", "amarillo"], ["verde", "verde"]] }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "Prende un LED" },
  { type: "apagar_led", message0: "apagar LED %1", args0: [{ type: "field_dropdown", name: "COLOR", options: [["rojo", "rojo"], ["amarillo", "amarillo"], ["verde", "verde"]] }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "Apaga un LED" },
  { type: "encender_pin", message0: "encender pin %1", args0: [{ type: "field_number", name: "PIN", value: 13, min: 2, max: 13, precision: 1 }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "digitalWrite(pin, HIGH)" },
  { type: "apagar_pin", message0: "apagar pin %1", args0: [{ type: "field_number", name: "PIN", value: 13, min: 2, max: 13, precision: 1 }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "digitalWrite(pin, LOW)" },
  { type: "esperar_s", message0: "esperar %1 segundos", args0: [{ type: "field_number", name: "SEG", value: 1, min: 0.1, max: 10, precision: 0.1 }], previousStatement: null, nextStatement: null, colour: 45, tooltip: "delay()" },
  { type: "repetir_n", message0: "repetir %1 veces %2 %3", args0: [{ type: "field_number", name: "N", value: 3, min: 1, max: 100, precision: 1 }, { type: "input_dummy" }, { type: "input_statement", name: "DO" }], previousStatement: null, nextStatement: null, colour: 120, tooltip: "for" },
  { type: "por_siempre", message0: "por siempre %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], previousStatement: null, colour: 120, tooltip: "loop()" },
  { type: "si_sino", message0: "si %1 %2 entonces %3 si no %4", args0: [{ type: "input_value", name: "COND", check: "Boolean" }, { type: "input_dummy" }, { type: "input_statement", name: "THEN" }, { type: "input_statement", name: "ELSE" }], previousStatement: null, nextStatement: null, colour: 210, tooltip: "if / else" },
  { type: "boton_presionado", message0: "botón presionado", output: "Boolean", colour: 160, tooltip: "digitalRead(2)" },
  { type: "leer_luz", message0: "nivel de luz", output: "Number", colour: 160, tooltip: "analogRead(A0): 0 = oscuro, 1023 = mucha luz" },
  { type: "comparar", message0: "%1 %2 %3", args0: [{ type: "input_value", name: "A", check: "Number" }, { type: "field_dropdown", name: "OP", options: [["<", "LT"], [">", "GT"], ["≤", "LTE"], ["≥", "GTE"], ["=", "EQ"], ["≠", "NEQ"]] }, { type: "input_value", name: "B", check: "Number" }], inputsInline: true, output: "Boolean", colour: 210, tooltip: "Compara dos números" },
  { type: "tono", message0: "sonar nota %1 Hz por %2 ms", args0: [{ type: "input_value", name: "FREQ", check: "Number" }, { type: "field_number", name: "MS", value: 300, min: 50, max: 2000, precision: 50 }], inputsInline: true, previousStatement: null, nextStatement: null, colour: 290, tooltip: "tone()" },
  { type: "servo_mover", message0: "mover brazo a %1 °", args0: [{ type: "input_value", name: "ANG", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: 330, tooltip: "servo.write()" },
];

const num = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const b = (type: string, extra: Record<string, unknown> = {}) => ({ kind: "block", type, ...extra });

export const TB = {
  led: b("encender_led"),
  ledOff: b("apagar_led"),
  pin: b("encender_pin"),
  pinOff: b("apagar_pin"),
  wait: b("esperar_s"),
  repeat: b("repetir_n"),
  forever: b("por_siempre"),
  ifelse: b("si_sino"),
  button: b("boton_presionado"),
  light: b("leer_luz"),
  cmp: b("comparar", { inputs: { A: {}, B: num(400) } }),
  tone: b("tono", { inputs: { FREQ: num(440) } }),
  servo: b("servo_mover", { inputs: { ANG: num(90) } }),
  num: b("math_number"),
  set: b("variables_set", { fields: { VAR: { name: "nota" } }, inputs: { VALUE: num(262) } }),
  change: b("math_change", { fields: { VAR: { name: "nota" } }, inputs: { DELTA: num(50) } }),
  get: b("variables_get", { fields: { VAR: { name: "nota" } } }),
};

export function toolbox(keys: (keyof typeof TB)[]) {
  return { kind: "flyoutToolbox", contents: keys.map((k) => TB[k]) };
}
