// Comparación de resultados de consultas SQL. Es JavaScript simple (.mjs) a
// propósito: lo usa tanto la app como el script de verificación del caso
// (scripts/agora/verificar-caso.mjs), que corre en Node sin compilar.

function celda(v) {
  if (v === null || v === undefined) return "NULL";
  return String(v);
}

/**
 * @param {{columns: string[], values: unknown[][]}} usuario
 * @param {{columns: string[], values: unknown[][]}} esperado
 * @param {boolean} ordenado  si el orden de las filas importa (ORDER BY)
 * @returns {{ok: boolean, motivo?: "columnas"|"filas"|"valores"|"orden", detalle?: string}}
 */
export function compararResultados(usuario, esperado, ordenado) {
  if (usuario.columns.length !== esperado.columns.length) {
    return { ok: false, motivo: "columnas", detalle: `${usuario.columns.length} columnas, se esperaban ${esperado.columns.length}` };
  }
  if (usuario.values.length !== esperado.values.length) {
    return { ok: false, motivo: "filas", detalle: `${usuario.values.length} filas, se esperaban ${esperado.values.length}` };
  }
  const u = usuario.values.map((r) => JSON.stringify(r.map(celda)));
  const e = esperado.values.map((r) => JSON.stringify(r.map(celda)));
  if (ordenado) {
    for (let i = 0; i < e.length; i++) if (u[i] !== e[i]) return { ok: false, motivo: "orden", detalle: `la fila ${i + 1} no coincide` };
    return { ok: true };
  }
  const su = [...u].sort();
  const se = [...e].sort();
  for (let i = 0; i < se.length; i++) if (su[i] !== se[i]) return { ok: false, motivo: "valores", detalle: "los datos no coinciden" };
  return { ok: true };
}

/** Quita comentarios y espacios repetidos para revisar palabras clave. */
export function limpiarSql(sql) {
  return sql.replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\s+/g, " ").trim();
}

/** Devuelve la lista de palabras clave de `requiere` que NO aparecen en la consulta. */
export function faltantes(sql, requiere) {
  const s = limpiarSql(sql);
  return requiere.filter((r) => !new RegExp(r, "i").test(s));
}

/** Solo se permiten consultas de lectura (una sola sentencia). */
export function esConsultaSegura(sql) {
  const s = limpiarSql(sql).replace(/;\s*$/, "");
  if (!s) return false;
  if (s.includes(";")) return false;
  return /^(select|with)\b/i.test(s);
}
