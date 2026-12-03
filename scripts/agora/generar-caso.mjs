// Genera la base de datos ficticia del curso «Expediente 8327» (SQLite).
// No usa Python/Faker: nombres y datos inventados con listas propias y un
// generador pseudoaleatorio con semilla fija, así el resultado es siempre el
// mismo y el caso se puede verificar (scripts/agora/verificar-caso.mjs).
//
// Uso:  node scripts/agora/generar-caso.mjs
// Salida: public/agora/caso/evento.db (+ copia de sql.js para el navegador)

import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const initSqlJs = require("sql.js");
const OUT = "public/agora/caso";
mkdirSync(OUT, { recursive: true });

// ---------- azar con semilla ----------
let seed = 8327;
function rnd() {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const T = (h, m) => h * 60 + m;
const rangeT = (a, b) => hhmm(int(a, b));

const NOMBRES = ["Ana","Luis","María","Carlos","Sofía","Diego","Valeria","Jorge","Camila","Andrés","Daniela","Emilio","Fernanda","Gael","Helena","Ismael","Jimena","Kevin","Lucía","Mauricio","Natalia","Omar","Paola","Rafael","Regina","Santiago","Tania","Ulises","Victoria","Xavier","Yolanda","Zaira","Bruno","Citlali","Dylan","Elena","Fabián","Gabriela","Héctor","Irene","Joaquín","Karen","Lorenzo","Mariana","Nicolás","Olivia","Pablo","Renata","Samuel","Tadeo","Abril","Bernardo","Cecilia","Dalia","Esteban","Frida","Gonzalo","Hugo","Ivana","Julián"];
const APELLIDOS = ["García","Hernández","López","Martínez","González","Pérez","Sánchez","Ramírez","Torres","Flores","Rivera","Gómez","Díaz","Cruz","Morales","Reyes","Gutiérrez","Ortiz","Chávez","Ruiz","Jiménez","Mendoza","Vargas","Castillo","Romero","Herrera","Medina","Aguilar","Vega","Campos","Fuentes","Salinas","Rangel","Navarro","Paredes","Cortés","Lara","Ibáñez","Montes","Núñez","Quintero","Solís","Trejo","Valdez","Zamora","Ávila","Barrera","Cabrera","Delgado","Esquivel"];

const usados = new Set(["Iván Robles", "Sofía Mena", "Leo Duarte", "Karla Ibarra", "Dante Olvera", "Mónica Reyes", "Pablo Núñez"]);
function nombreNuevo() {
  for (;;) {
    const n = `${pick(NOMBRES)} ${pick(APELLIDOS)}`;
    if (!usados.has(n)) { usados.add(n); return n; }
  }
}

// ---------- tablas ----------
const EQUIPOS = [
  [1, "Titanes del Sur", "Oaxaca", 3, 1],
  [2, "Cóndores Azules", "Monterrey", 5, 0],
  [3, "Halcones del Norte", "Chihuahua", 1, 0],
  [4, "Robo-Jaguares", "Mérida", 2, 0],
  [5, "Tormenta Roja", "Guadalajara", 4, 0],
  [6, "Alquimistas", "Puebla", 6, 0],
  [7, "Lobos de Acero", "Saltillo", 7, 0],
  [8, "Dragones Verdes", "Veracruz", 8, 0],
  [9, "Quimera Bots", "Querétaro", 9, 0],
  [10, "Aurora Mecánica", "Morelia", 10, 0],
  [11, "Cometas", "Tijuana", 11, 0],
  [12, "Gigantes del Valle", "Toluca", 12, 0],
];
const ROL_GAFETE = { participante: "rojo", mentor: "verde", juez: "dorado", voluntario: "azul", staff: "blanco" };

const personas = []; // [id, nombre, rol, equipo_id, gafete]
const add = (nombre, rol, equipo) => { const id = personas.length + 1; personas.push([id, nombre, rol, equipo, ROL_GAFETE[rol]]); return id; };
// Personajes del caso (ids fijos 1 a 5)
add("Iván Robles", "mentor", 2);
add("Sofía Mena", "juez", null);
add("Leo Duarte", "voluntario", null);
add("Karla Ibarra", "participante", 1);
add("Dante Olvera", "staff", null);
for (const e of EQUIPOS) {
  const n = e[0] === 1 ? 6 : 7;
  for (let i = 0; i < n; i++) add(nombreNuevo(), "participante", e[0]);
  if (e[0] !== 2) add(nombreNuevo(), "mentor", e[0]);
}
for (let i = 0; i < 7; i++) add(nombreNuevo(), "juez", null);
for (let i = 0; i < 16; i++) add(nombreNuevo(), "voluntario", null);
for (let i = 0; i < 6; i++) add(nombreNuevo(), "staff", null);

const equipoPit = Object.fromEntries(EQUIPOS.map((e) => [e[0], e[3]]));
const accesos = []; // [persona_id, zona, hora, tipo]
const scan = (pid, zona, hora, tipo) => accesos.push([pid, zona, hora, tipo]);
const FIJOS = new Set([1, 2, 3, 4, 5]);

for (const [id, , rol, equipo] of personas) {
  if (FIJOS.has(id)) continue;
  // entrada y salida del evento
  scan(id, "entrada principal", rangeT(T(17, 0), T(18, 30)), "entrada");
  scan(id, "entrada principal", rangeT(T(23, 10), T(23, 55)), "salida");
  if (rol === "participante" || rol === "mentor") {
    const pit = equipoPit[equipo];
    scan(id, `pit ${pit}`, rangeT(T(18, 35), T(19, 5)), "entrada");
    if (rnd() < 0.5) scan(id, `pit ${pit}`, rangeT(T(19, 30), T(21, 30)), "salida");
    // visitas a otros pits (nunca al pit 3 ni al 4 después de las 22:00)
    const n = int(0, 2);
    for (let k = 0; k < n; k++) {
      let p = int(1, 12);
      if (p === 3 || p === pit) p = pit === 5 ? 6 : 5;
      scan(id, `pit ${p}`, rangeT(T(19, 30), T(21, 55)), "entrada");
    }
  }
  const zonas = ["comedor", "estadio", "taller", "bodega"];
  const k = rol === "participante" ? int(1, 2) : int(2, 5);
  for (let j = 0; j < k; j++) scan(id, pick(zonas), rangeT(T(18, 40), T(22, 30)), j % 2 ? "salida" : "entrada");
}

// Personajes del caso
scan(1, "entrada principal", "17:20", "entrada"); scan(1, "pit 5", "18:00", "entrada");
scan(1, "pit 3", "21:15", "entrada"); scan(1, "pit 3", "21:30", "salida");
scan(1, "bodega", "21:45", "entrada"); scan(1, "pit 5", "22:42", "entrada"); scan(1, "pit 5", "22:55", "salida");
scan(1, "entrada principal", "23:40", "salida");
scan(2, "entrada principal", "17:00", "entrada"); scan(2, "pit 3", "22:20", "entrada"); scan(2, "pit 3", "22:30", "salida");
scan(2, "pit 4", "22:35", "entrada"); scan(2, "pit 1", "21:40", "entrada"); scan(2, "pit 2", "21:55", "entrada");
scan(2, "entrada principal", "23:30", "salida");
scan(3, "entrada principal", "17:40", "entrada"); scan(3, "pit 3", "19:10", "entrada"); scan(3, "pit 3", "20:30", "entrada");
scan(3, "comedor", "21:00", "entrada"); scan(3, "pit 3", "21:40", "entrada"); scan(3, "pit 3", "22:41", "entrada");
scan(3, "pit 3", "22:49", "salida"); scan(3, "entrada principal", "23:30", "salida");
scan(4, "entrada principal", "17:50", "entrada"); scan(4, "pit 3", "18:30", "entrada"); scan(4, "pit 3", "22:30", "entrada");
scan(4, "pit 3", "22:39", "salida"); scan(4, "comedor", "22:50", "entrada"); scan(4, "entrada principal", "23:35", "salida");
scan(5, "entrada principal", "17:10", "entrada"); scan(5, "bodega", "22:05", "entrada"); scan(5, "pit 3", "22:15", "entrada");
scan(5, "pit 3", "22:25", "salida"); scan(5, "taller", "22:40", "entrada"); scan(5, "entrada principal", "23:50", "salida");

accesos.sort((a, b) => a[2].localeCompare(b[2]) || a[0] - b[0]);

const camaras = [
  ["entrada principal", "activa", "17:00", "23:59"],
  ["estadio", "activa", "17:00", "23:59"],
  ["comedor", "activa", "17:00", "19:29"],
  ["comedor", "sin señal", "19:30", "19:35"],
  ["comedor", "activa", "19:36", "23:59"],
  ["taller", "activa", "17:00", "23:59"],
  ["bodega", "activa", "17:00", "23:59"],
  ["pit 1", "activa", "17:00", "23:59"],
  ["pit 2", "activa", "17:00", "23:59"],
  ["pit 3", "activa", "17:00", "22:39"],
  ["pit 3", "sin señal", "22:40", "23:02"],
  ["pit 3", "activa", "23:03", "23:59"],
  ["pit 4", "activa", "17:00", "23:59"],
  ["pit 5", "activa", "17:00", "23:59"],
];

// ---------- testimonios ----------
const testimonios = []; // [testigo, texto, hora]
const usadasH = new Set();
const tes = (testigo, texto, hora) => { usadasH.add(hora); testimonios.push([testigo, texto, hora]); };
tes("Pablo Núñez", "Un voluntario con gafete azul me dio agua a las 19:50 en el pit 3.", "19:52");
tes("Mónica Reyes", "Vi a alguien con gafete azul salir corriendo del pit 3.", "22:49");
tes("Mónica Reyes", "Creo que vi algo raro cerca del pit 3, pero no estoy segura.", "22:58");
tes("Roberto Salas", "Había una lona azul tapando el pit 2.", "20:05");
tes("Elisa Beltrán", "La camiseta azul del otro equipo estaba tirada cerca del pit 4.", "21:10");
tes("Tomás Rivas", "Perdí mi gafete rojo en el comedor.", "20:40");
tes("Lourdes Pineda", "Mi gafete no pasaba en la entrada.", "18:20");
tes(null, "Alguien dijo que el robot campeón ya no estaba. No sé quién.", "23:07");
tes(null, "Escuché ruedas de carrito cerca de la bodega.", "22:44");
tes("Mónica Pérez", "Vi pasar un carrito hacia la salida del estadio.", "22:53");
tes("Guardia de seguridad", "Cerraron el pit 3 con cinta a las 23:05.", "23:05");
tes("Guardia de seguridad", "Nadie más pasó por el pit 3 después de la cinta.", "23:12");
tes("Fátima Orozco", "Ya cerraron el comedor, todos a dormir.", "23:20");
const PLANTILLAS = [
  "El comedor estaba lleno y tardaron mucho en servir.", "Se acabaron las baterías en la tienda.", "Mi equipo tuvo un problema con el cable USB.", "La final empieza a las 9 de la mañana.", "Un juez revisó nuestro cuaderno de ingeniería.", "Había mucho ruido en el estadio.", "Nos prestaron un destornillador en el taller.", "Vi a mucha gente en la bodega por las cajas.", "El pit 6 tenía música muy alta.", "Se fue la luz un momento en el taller.", "Tuvimos que cargar baterías toda la noche.", "El marcador del estadio falló un rato.", "Un robot se atoró en la rampa de prueba.", "Los voluntarios repartieron botellas de agua.", "Alguien dejó una mochila en el comedor.",
];
const TESTIGOS = ["Aldo Camacho", "Brenda Ochoa", "César Lugo", "Dulce Ponce", "Efraín Soto", "Gisela Duarte", "Ignacio Bravo", "Julieta Ramos", "Kenia Villa", "Leonel Cano", "Marisol Peña", "Noé Arce"];
let guard = 0;
while (testimonios.length < 40 && guard++ < 500) {
  const h = hhmm(int(T(18, 10), T(23, 25)));
  if (usadasH.has(h) || (h >= "22:40" && h <= "23:25" && rnd() < 0.7)) continue;
  tes(rnd() < 0.15 ? null : pick(TESTIGOS), pick(PLANTILLAS), h);
}
// Textos incompletos
testimonios.push([pick(TESTIGOS), null, "21:47"]); usadasH.add("21:47");
testimonios.push(["Ana", "Creo que vi un gaf", "22:01"]); usadasH.add("22:01");
testimonios.sort((a, b) => a[2].localeCompare(b[2]));

// ---------- tienda ----------
const ARTICULOS = [["cinta adhesiva", 35], ["baterías AA", 60], ["cadena", 90], ["tornillos M3", 40], ["playera del evento", 220], ["gorra", 150], ["refresco", 25], ["botana", 30], ["cable USB", 80], ["pila de 9V", 55], ["zip ties", 30]];
const tienda = []; // [persona_id, articulo, hora, precio]
for (let i = 0; i < 105; i++) {
  const [a, p] = pick(ARTICULOS);
  tienda.push([int(6, personas.length), a, rangeT(T(17, 45), T(22, 40)), p]);
}
// Compradores del «carrito plegable»: Iván y alguien más que nunca estuvo en el pit 3.
tienda.push([1, "carrito plegable", "19:20", 450]);
tienda.push([42, "carrito plegable", "18:50", 450]);
tienda.push([3, "refresco", "20:15", 25]);
tienda.sort((a, b) => a[2].localeCompare(b[2]));

// ---------- escribir la base ----------
const SQL = await initSqlJs();
const db = new SQL.Database();
db.run(`
CREATE TABLE equipos (id INTEGER PRIMARY KEY, nombre TEXT, ciudad TEXT, pit INTEGER, campeon INTEGER);
CREATE TABLE personas (id INTEGER PRIMARY KEY, nombre TEXT, rol TEXT, equipo_id INTEGER, gafete TEXT);
CREATE TABLE accesos (id INTEGER PRIMARY KEY, persona_id INTEGER, zona TEXT, hora TEXT, tipo TEXT);
CREATE TABLE camaras (id INTEGER PRIMARY KEY, zona TEXT, estado TEXT, desde TEXT, hasta TEXT);
CREATE TABLE testimonios (id INTEGER PRIMARY KEY, testigo TEXT, texto TEXT, hora TEXT);
CREATE TABLE tienda (id INTEGER PRIMARY KEY, persona_id INTEGER, articulo TEXT, hora TEXT, precio INTEGER);
`);
const ins = (tabla, filas) => {
  const n = filas[0].length;
  const st = db.prepare(`INSERT INTO ${tabla} VALUES (${Array(n + 1).fill("?").join(",")})`);
  filas.forEach((f, i) => st.run([i + 1, ...f]));
  st.free();
};
db.run("BEGIN");
db.run("INSERT INTO equipos VALUES " + EQUIPOS.map((e) => `(${e[0]},'${e[1]}','${e[2]}',${e[3]},${e[4]})`).join(","));
{
  const st = db.prepare("INSERT INTO personas VALUES (?,?,?,?,?)");
  for (const p of personas) st.run(p);
  st.free();
}
ins("accesos", accesos); ins("camaras", camaras); ins("testimonios", testimonios); ins("tienda", tienda);
db.run("COMMIT");
writeFileSync(`${OUT}/evento.db`, Buffer.from(db.export()));
copyFileSync("node_modules/sql.js/dist/sql-wasm-browser.js", `${OUT}/sql-wasm.js`);
copyFileSync("node_modules/sql.js/dist/sql-wasm-browser.wasm", `${OUT}/sql-wasm.wasm`);
console.log({ personas: personas.length, accesos: accesos.length, testimonios: testimonios.length, tienda: tienda.length, camaras: camaras.length });
