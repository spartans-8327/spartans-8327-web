// Textos y datos del curso "El arbolito que aprendió a ver". Va en español
// (primero en español, ver docs/agora-kit/LEEME.md). Para agregar inglés más
// adelante basta con duplicar este archivo como arbolito.en.ts y elegirlo
// según el idioma — por eso ningún texto está escrito dentro de los componentes.

import type { SignalId } from "@/lib/agora/vision/frames";

export type SignalDef = {
  id: SignalId;
  /** Nombre con cámara (gesto de la mano) y sin cámara (dibujo). */
  cam: string;
  nocam: string;
  /** Qué hace en el árbol. */
  accion: "luces" | "apagar" | "fiesta" | "nada";
  accionTexto: string;
  color: string;
  /** Cómo se hace la señal con la cámara (instrucción corta). */
  camAyuda: string;
};

export const SIGNALS: Record<SignalId, SignalDef> = {
  estrella: { id: "estrella", cam: "Mano abierta", nocam: "Estrella", accion: "luces", accionTexto: "enciende luces", color: "#ffd23f", camAyuda: "Muestra la palma abierta, con los 5 dedos separados" },
  esfera: { id: "esfera", cam: "Puño", nocam: "Esfera", accion: "apagar", accionTexto: "apaga todo", color: "#33e1ff", camAyuda: "Cierra la mano en un puño" },
  campana: { id: "campana", cam: "Dos dedos", nocam: "Campana", accion: "fiesta", accionTexto: "modo fiesta", color: "#ff8ab0", camAyuda: "Levanta solo el índice y el dedo medio (la V)" },
  nada: { id: "nada", cam: "Nada", nocam: "Nada", accion: "nada", accionTexto: "no hace nada", color: "#c9d2ea", camAyuda: "No muestres ninguna señal: solo tu fondo o tu cara" },
};

export function signalName(id: SignalId, mode: "camera" | "nocam") {
  return mode === "camera" ? SIGNALS[id].cam : SIGNALS[id].nocam;
}

export type StationLevelId = "primeras-clases" | "ensename-a-ver" | "mas-luces" | "modelo-se-equivoca" | "sin-falsas-alarmas" | "jefe" | "bonus";

export const STATION: Record<
  StationLevelId,
  {
    titulo: string;
    meta: string;
    classes: SignalId[];
    /** Fotos mínimas por clase para poder entrenar. */
    minPorClase: number;
    intro: string;
    introNocam: string;
    exito: string;
    pistas: string[];
  }
> = {
  "primeras-clases": {
    titulo: "Primeras clases",
    meta: "Graba unas 30 fotos: 15 de «mano abierta» y 15 de «nada»",
    classes: ["estrella", "nada"],
    minPorClase: 15,
    intro: "¡Hola! Tengo cámara pero no sé qué es una mano. Mantén apretado «Grabar» mientras muestras la señal. Cada foto es un ejemplo para aprender.",
    introNocam: "¡Hola! Sin cámara aprendemos con dibujos. Mantén apretado «Grabar» y yo guardo ejemplos de cada clase. Mientras más variados, mejor.",
    exito: "¡Eso es! Ya tengo datos de entrenamiento. Con ejemplos de cada clase puedo aprender a distinguirlas.",
    pistas: [
      "Una «clase» es una categoría. Aquí tengo dos: «mano abierta» y «nada». Necesito fotos de las dos.",
      "Mueve un poco la mano entre foto y foto (más cerca, más lejos, inclinada): así tengo ejemplos variados.",
    ],
  },
  "ensename-a-ver": {
    titulo: "Enséñale a ver",
    meta: "Entrena a Lucero y enciende el árbol con tu señal",
    classes: ["estrella", "nada"],
    minPorClase: 10,
    intro: "Ahora sí: pulsa ENTRENAR. Voy a comparar cada cosa nueva que vea con tus fotos y te diré qué tan segura estoy (el porcentaje).",
    introNocam: "Pulsa ENTRENAR. Voy a comparar cada carta nueva con tus ejemplos. Toca una carta de la bandeja para enseñármela.",
    exito: "¡Se encendió! Eso es predecir: comparar lo nuevo con lo que aprendiste y decir qué tan seguro estás.",
    pistas: [
      "Si tu mano abierta no enciende el árbol, mira la barra: si el porcentaje no llega a la línea blanca, graba más fotos de esa señal.",
      "El porcentaje de confianza dice qué tan parecido es lo que ve a tus ejemplos. Si es bajo, el árbol no se enciende.",
    ],
  },
  "mas-luces": {
    titulo: "Más luces",
    meta: "Enseña 4 señales al árbol",
    classes: ["estrella", "esfera", "campana", "nada"],
    minPorClase: 12,
    intro: "¡Más clases! Graba las 4 y pulsa ENTRENAR. Cada señal hace algo distinto en el árbol: luces, apagar y fiesta.",
    introNocam: "¡Más clases! Graba las 4 (estrella, esfera, campana y nada), pulsa ENTRENAR y toca cartas para ver qué hace cada una.",
    exito: "¡Cuatro señales, cuatro respuestas! Con más clases el modelo tiene que distinguir mejor.",
    pistas: [
      "Con más clases hay más confusiones posibles. Graba la misma cantidad de fotos de cada una.",
      "Si dos señales se parecen, el modelo las confunde: haz las señales bien distintas entre sí.",
    ],
  },
  "modelo-se-equivoca": {
    titulo: "El modelo se equivoca",
    meta: "Haz que funcione con otra luz, otro fondo y otra persona",
    classes: ["estrella", "esfera", "campana", "nada"],
    minPorClase: 8,
    intro: "Uy… a veces me equivoco cuando cambia la luz, el fondo o la persona. Eso se llama sesgo: solo aprendí lo que me enseñaste. Grábame ejemplos en condiciones distintas.",
    introNocam: "Uy… con fondos nuevos (noche, rayas, cálido) me equivoco. Eso es sesgo: solo aprendí con fondos normales. Agrégame ejemplos de esos fondos.",
    exito: "¡Ahora aguanto cambios! Datos variados = modelo más justo y más seguro.",
    pistas: [
      "Elige una etiqueta de variedad (otra luz, otro fondo, otra persona), graba ejemplos y pulsa ENTRENAR otra vez.",
      "Necesitas ejemplos de al menos 3 condiciones distintas. Pídele a alguien más que haga las señales.",
    ],
  },
  "sin-falsas-alarmas": {
    titulo: "Sin falsas alarmas",
    meta: "Encuentra el umbral con menos errores",
    classes: ["estrella", "esfera", "campana", "nada"],
    minPorClase: 8,
    intro: "Si el umbral es muy bajo, me emociono con cualquier cosa (falsas alarmas). Si es muy alto, me da pena y no reconozco nada (falsos negativos). Busca el punto medio.",
    introNocam: "Tengo una bandeja de prueba. Mueve el umbral para que reconozca todas las estrellas y no se emocione con lo demás.",
    exito: "¡Umbral afinado! Ya sabes que equivocarse tiene dos sabores: alarmas de más y señales que se pierden.",
    pistas: [
      "Un falso positivo es una alarma sin señal. Un falso negativo es una señal que se me pasó. Mira los puntos rojos y verdes.",
      "Mueve el umbral poco a poco: súbelo si hay muchos puntos rojos a su derecha, bájalo si hay verdes a su izquierda. Busca el menor total de errores.",
      "Si ningún umbral queda bien, el problema son los datos, no el umbral: agrega fotos variadas y vuelve a entrenar.",
    ],
  },
  jefe: {
    titulo: "Jefe final",
    meta: "Haz las 4 señales en orden antes de que se acabe el tiempo",
    classes: ["estrella", "esfera", "campana", "nada"],
    minPorClase: 8,
    intro: "¡Es casi medianoche! Haz las señales en el orden que te pido, una tras otra. ¡Todo lo que aprendiste junto!",
    introNocam: "¡Es casi medianoche! Toca las cartas correctas en el orden que te pido. Yo las reconozco con mi modelo.",
    exito: "¡El árbol brilla en toda la plaza! Lo lograste antes de la medianoche.",
    pistas: [
      "Mantén la señal firme un momentito: necesito verla un instante seguida para estar segura.",
      "Si falla una señal, regresa un nivel a graba más fotos de esa clase.",
    ],
  },
  bonus: {
    titulo: "Bonus: arbolito real",
    meta: "Enciende un arbolito de verdad con Arduino",
    classes: ["estrella", "esfera", "campana", "nada"],
    minPorClase: 8,
    intro: "¡Bonus! Mi modelo puede mandar órdenes a un Arduino por el cable USB. Conéctalo, y cuando yo vea tu señal, las luces de verdad reaccionan.",
    introNocam: "¡Bonus! Mi modelo puede mandar órdenes a un Arduino por el cable USB. Conéctalo (o usa el modo simulado) y toca las cartas.",
    exito: "¡Lo lograste! La inteligencia artificial acaba de mover el mundo real: de la cámara a las luces.",
    pistas: [
      "Primero entrena (necesitas las 4 clases), luego conecta el Arduino con el botón de abajo. Solo funciona en Chrome o Edge.",
      "El Arduino debe tener el código de ejemplo cargado. Ábrelo en «Ver código para Arduino» y súbelo desde el Arduino IDE.",
    ],
  },
};

export const PROLOGO = {
  titulo: "Prólogo: píxeles",
  meta: "Haz zoom hasta ver los números de una foto",
  intro: "Para mí una foto es solo una cuadrícula de cuadritos llamados píxeles. Cada píxel son 3 números: rojo, verde y azul (RGB), de 0 a 255. ¡Haz zoom y míralos!",
  zoomInstruccion: "Mueve el zoom hasta ver los cuadritos y toca 3 píxeles distintos.",
  quizPregunta: "Un píxel tiene R=255, G=0, B=0. ¿De qué color es?",
  quizOpciones: ["Rojo", "Verde", "Azul", "Negro"],
  quizCorrecta: 0,
  quizExito: "¡Exacto! 255 de rojo y nada de verde ni azul = rojo puro. Mezclando R, G y B se forma cualquier color.",
  quizError: "Casi. Recuerda: R es rojo, G es verde y B es azul. Con R=255 y G=B=0 solo hay rojo.",
  pistas: ["Cada píxel tiene 3 números: R (rojo), G (verde) y B (azul).", "0 = nada de ese color, 255 = todo el color. 255,255,255 es blanco."],
};

export const CIERRE = {
  titulo: "Cierre: tu comunidad",
  meta: "Piensa dónde ayudaría la visión artificial cerca de ti",
  intro: "Ya entrenaste un modelo de verdad. Ahora lo importante: pensar para qué usarlo… y cuándo NO.",
  pregunta: "¿Dónde ayudaría la visión artificial en tu comunidad?",
  opciones: [
    "Revisar si una planta está enferma",
    "Leer señales de tránsito para personas con baja visión",
    "Contar cuántos camiones llegan a un crucero",
    "Detectar basura en el río o en la calle",
    "Ayudar en la escuela a clasificar materiales para reciclar",
    "Otra idea (escríbela)",
  ],
  ideaPlaceholder: "Escribe tu idea (se queda solo en tu pantalla)",
  reflexionTitulo: "Piensa también…",
  reflexiones: [
    "¿Qué pasaría si el modelo solo aprendió con fotos de un tipo de persona?",
    "¿Quién debería poder usar cámaras para reconocer personas, y para qué?",
    "¿Cómo te darías cuenta de que el modelo se equivoca?",
  ],
  privacidad: "Tus fotos nunca salieron de tu compu y se borran al cerrar esta página.",
  teachable: "Probar Teachable Machine",
  teachableUrl: "https://teachablemachine.withgoogle.com/",
  continuar: "Terminar el curso",
  elige: "Elige una (o más) y escribe la tuya si quieres",
};
