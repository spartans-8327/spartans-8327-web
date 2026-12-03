// Verifica el caso «Expediente 8327»: que cada consulta de referencia
// devuelve lo esperado, que las consultas incorrectas NO pasan el
// validador, y que la historia (culpable, cerebro) sale de los datos.
// Uso: node scripts/agora/verificar-caso.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { compararResultados, faltantes, esConsultaSegura } from "../../src/lib/agora/caso/comparar.mjs";

const require = createRequire(import.meta.url);
const initSqlJs = require("sql.js");
const SQL = await initSqlJs();
const db = new SQL.Database(readFileSync("public/agora/caso/evento.db"));
const niveles = JSON.parse(readFileSync("src/lib/agora/caso/niveles.json", "utf8"));

const run = (sql) => {
  const r = db.exec(sql)[0];
  return r ?? { columns: [], values: [] };
};
let fallos = 0;
const bad = (m) => { fallos++; console.log("✗", m); };

for (const [id, nivel] of Object.entries(niveles)) {
  nivel.tareas.forEach((t, i) => {
    const etiqueta = `${id} #${i + 1}`;
    if (!esConsultaSegura(t.referencia)) bad(`${etiqueta}: la referencia no es segura`);
    const ref = run(t.referencia);
    if (ref.values.length !== t.filas) bad(`${etiqueta}: filas ${ref.values.length} ≠ ${t.filas}`);
    if (faltantes(t.referencia, t.requiere).length) bad(`${etiqueta}: la referencia no cumple sus propios requisitos`);
    for (const mala of t.incorrectas) {
      let pasa = false;
      try {
        const u = run(mala);
        pasa = compararResultados(u, ref, !!t.ordenado).ok && faltantes(mala, t.requiere).length === 0;
      } catch { pasa = false; }
      if (pasa) bad(`${etiqueta}: una consulta incorrecta pasa → ${mala}`);
    }
    // trampa: devolver los valores literales sin consultar la tabla
    const literal = "SELECT " + ref.values[0].map((v) => (typeof v === "number" ? v : `'${String(v).replace(/'/g, "''")}'`)).join(", ");
    if (faltantes(literal, t.requiere).length === 0) bad(`${etiqueta}: una respuesta literal pasaría los requisitos`);
  });
}

// La historia sale de los datos
const eq = (a, b, m) => JSON.stringify(a) !== JSON.stringify(b) && bad(`${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
eq(run("SELECT nombre FROM personas WHERE id IN (2,3,4,5) ORDER BY id").values.flat(), ["Sofía Mena", "Leo Duarte", "Karla Ibarra", "Dante Olvera"], "ids de sospechosos");
eq(run("SELECT nombre FROM personas WHERE id = 1").values.flat(), ["Iván Robles"], "Iván es el id 1");
eq(run(niveles["cruzar-pistas"].tareas[1].referencia).values.map((r) => r.join(" ")), ["Leo Duarte 22:41", "Leo Duarte 22:49"], "solo Leo con la cámara apagada");
eq(run(niveles.patron.tareas[2].referencia).values, [[3, 5]], "Leo escaneó 5 veces");
eq(run("SELECT COUNT(*) FROM accesos WHERE zona='pit 3' AND persona_id=4").values, [[3]], "Karla escaneó 3 veces");
eq(run(niveles.bonus.tareas[1].referencia).values.flat(), ["Iván Robles"], "Iván planeó");
eq(run("SELECT COUNT(*) FROM testimonios WHERE texto LIKE '%gafete azul%'").values, [[2]], "dos testimonios con «gafete azul»");
const t = (q) => run(q).values[0][0];
console.log("filas:", { personas: t("SELECT COUNT(*) FROM personas"), accesos: t("SELECT COUNT(*) FROM accesos"), testimonios: t("SELECT COUNT(*) FROM testimonios"), tienda: t("SELECT COUNT(*) FROM tienda") });
console.log(fallos ? `\n${fallos} problema(s)` : "\n✓ Caso verificado: solo las consultas correctas lo resuelven.");
process.exit(fallos ? 1 : 0);
