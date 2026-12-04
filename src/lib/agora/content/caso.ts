// Textos de «Expediente 8327: el robot desaparecido» (español). El contenido
// de cada pista (misiones, consultas de referencia, ayudas) está en
// src/lib/agora/caso/niveles.json.

export type Sospechoso = {
  id: "ivan" | "sofia" | "leo" | "karla" | "dante";
  nombre: string;
  rol: string;
  img?: string;
  /** Pista tras la cual aparece (si no, está desde el inicio). */
  aparece?: string;
  /** Nota que se muestra al terminar «Cruzar pistas». */
  nota: string;
};

export const SOSPECHOSOS: Sospechoso[] = [
  { id: "ivan", nombre: "Iván Robles", rol: "Mentor del equipo rival", img: "/agora/personajes/ivan-robles.svg", nota: "Estaba en el pit 5 (22:42)." },
  { id: "sofia", nombre: "Sofía Mena", rol: "Jueza del torneo", img: "/agora/personajes/sofia-mena.svg", nota: "Salió del pit 3 a las 22:30." },
  { id: "leo", nombre: "Leo Duarte", rol: "Voluntario · gafete azul", img: "/agora/personajes/leo-duarte.svg", nota: "Dentro del pit 3 de 22:41 a 22:49, con la cámara apagada." },
  { id: "karla", nombre: "Karla Ibarra", rol: "Capitana del equipo campeón", img: "/agora/personajes/karla-ibarra.svg", nota: "Salió del pit 3 a las 22:39." },
  { id: "dante", nombre: "Dante Olvera", rol: "Staff técnico", aparece: "gafetes", nota: "Salió del pit 3 a las 22:25." },
];

export const CASO = {
  nombre: "Expediente 8327",
  subtitulo: "El robot desaparecido",
  portada: {
    sello: "CLASIFICADO",
    ficha: "CASO #001 · Torneo Regional · 14 de marzo · 22:47 · Pit 3",
    texto: "La noche antes de la final desaparece el robot campeón del pit 3. Todos los sospechosos tenían gafete. Los datos no mienten.",
    abrir: "ABRIR EXPEDIENTE",
    como: "¿CÓMO SE JUEGA?",
    // n = pistas resueltas, total = PISTA_IDS.length (misma fuente para
    // portada, modal y tablero, así nunca salen números distintos entre sí).
    rangoAbierto: (n: number, total: number, rango: string) => `Detective en formación · Rango: ${rango} · ${n} / ${total} pistas`,
    rangoCerrado: (rango: string) => `Caso cerrado · Rango: ${rango}`,
    detalle: "14+ años · ~68 min · no necesitas saber SQL",
    comoTitulo: "Cómo se juega",
    comoPasos: (total: number) => [
      "Cada pista es una misión: escribes una consulta SQL en la terminal y pulsas EJECUTAR.",
      "Si el resultado es el que busca el Agente Bit, se desbloquea una pista y se agrega al tablero.",
      "Si te atoras, PISTA te da una ayuda (cuesta 10 XP). Abre el Manual para repasar la sintaxis.",
      `Cuando tengas las ${total} pistas, ¡acusa al culpable!`,
    ],
    cerrar: "Entendido",
  },
  tablero: {
    titulo: "Tablero de pistas",
    caso: "Caso #001 · El robot desaparecido",
    resumen: "El robot campeón desapareció la noche antes de la final. Todos los sospechosos tenían gafete. Los datos no mienten.",
    pistas: (n: number, t: number) => `PISTAS ${n} / ${t}`,
    sinPistas: "Aún no tienes pistas. Abre la primera en la terminal.",
    terminal: "IR A LA TERMINAL",
    acusar: "ACUSAR AL CULPABLE",
    faltan: (n: number) => `ACUSAR · FALTAN ${n} PISTAS`,
    bonus: "BONUS: ¿quién lo planeó?",
    bloqueado: "BLOQUEADO",
    bloqueadoTexto: "Resuelve «Los gafetes»",
    volver: "Volver",
    pistaNombre: {
      caso0: "Caso 0 · Explora", reporte: "El reporte", testigos: "Los testigos", gafetes: "Los gafetes",
      patron: "El patrón", "cruzar-pistas": "Cruzar pistas", acusacion: "Acusación", bonus: "¿Quién lo planeó?",
    } as Record<string, string>,
  },
  terminal: {
    titulo: (t: string) => `Terminal SQL · ${t}`,
    mision: "Misión",
    tarea: (i: number, n: number) => `Paso ${i} de ${n}`,
    ejecutar: "▶ EJECUTAR",
    pista: "PISTA",
    pistaCosto: "−10 XP",
    esquema: "Esquema",
    manual: "Manual",
    resultado: "Resultado",
    filas: (n: number, ms: number) => `${n} fila${n === 1 ? "" : "s"} · ${ms} ms`,
    sinFilas: "La consulta no devolvió filas.",
    orSinParentesis: "Tu resultado tiene filas de más. ¿Usaste OR sin paréntesis? Agrupa así: (condición OR condición) AND el resto.",
    ejecutaPrimero: "Pulsa EJECUTAR para ver el resultado.",
    cargando: "Cargando la base de datos del evento…",
    errorCarga: "No se pudo cargar la base de datos. Revisa tu conexión.",
    reintentar: "Reintentar",
    usa: (l: string) => `Tu consulta debe usar: ${l}.`,
    columnas: (a: number, b: number) => `Tu resultado tiene ${a} columna${a === 1 ? "" : "s"} y se esperaban ${b}.`,
    nFilas: (a: number, b: number) => `Tu resultado tiene ${a} fila${a === 1 ? "" : "s"} y se esperaban ${b}.`,
    orden: "Las filas están en distinto orden. Revisa el ORDER BY.",
    valores: "Tus filas no son las esperadas. Revisa las condiciones del WHERE.",
    bien: "¡Correcto!",
    siguientePaso: "Siguiente paso →",
    desbloqueada: "¡PISTA DESBLOQUEADA!",
    alTablero: "Continuar →",
    ctrl: "Ctrl + Enter también ejecuta",
    mostrarPanel: "Esquema y manual",
  },
  acusacion: {
    titulo: "Acusación",
    meta: "Escribe el nombre del culpable",
    bit: "Es hora de acusar, detective. Revisa tus pistas y escribe el nombre completo de quien se llevó el robot. Tienes tantos intentos como quieras, pero un detective seguro necesita pocos.",
    pistasTitulo: "Tus pistas",
    placeholder: "Nombre y apellido",
    acusar: "ACUSAR",
    ayudas: ["Repasa la pista 5: ¿quién estaba dentro del pit 3 con la cámara apagada?", "Esa persona entró a las 22:41 y salió a las 22:49. Tiene gafete azul.", "Su nombre empieza con «L» y es voluntario."],
    mal: "Esa persona tiene coartada o no estaba ahí cuando la cámara se apagó. Revisa tus pistas.",
    vacio: "Escribe un nombre.",
    soloNombre: "Escribe nombre y apellido.",
    bien: "¡Correcto! Leo Duarte estuvo dentro del pit 3 de 22:41 a 22:49, justo cuando desapareció el robot y con la cámara apagada.",
    final: "Con su gafete azul, Leo pudo entrar sin llamar la atención. Pero ¿trabajaba solo? Hay un bonus para descubrir quién lo planeó.",
    continuar: "Cerrar el caso →",
    sinPistas: "Te faltan pistas: termina las pistas anteriores primero.",
  },
  victoria: { verCertificado: "Ver mi certificado", verTablero: "Tablero", irBonus: "Ir al bonus →" },
};
