// Textos del curso "El despertar de Talos" (español). Las misiones de cada
// nivel viven junto a su revisión en src/lib/agora/talos/levels.ts.

export const TALOS = {
  nombre: "El despertar de Talos",
  portada: {
    sub: "Arduino con programación en bloques",
    historia: "Talos, el gigante de bronce, lleva siglos apagado. Eres aprendiz de Hefesto: despierta cada uno de sus sistemas con tus propios bloques.",
    jugar: "Despertar a Talos",
    detalle: "10+ años · ~75 min · no necesitas Arduino",
  },
  ui: {
    volverMapa: "Volver al mapa",
    nivel: (n: number, total: number) => `Nivel ${n} de ${total}`,
    prologo: "Prólogo",
    meta: "Misión",
    probar: "▶ PROBAR",
    detener: "■ DETENER",
    reiniciar: "Reiniciar bloques",
    pista: "PISTA",
    pistaCosto: "−10 XP",
    verCodigo: "</> C++",
    cerrar: "Cerrar",
    copiar: "Copiar código",
    copiado: "¡Copiado!",
    velocidad: "Velocidad",
    boton: "Botón",
    luz: "Luz",
    luzOscuro: "oscuro",
    luzClaro: "luz",
    bloques: (n: number) => `${n} bloque${n === 1 ? "" : "s"}`,
    mision: "Tu misión",
    cumplida: "¡Misión cumplida!",
    reintenta: "Todavía no. Mira la lista y ajusta tus bloques.",
    sinBloques: "Arrastra bloques debajo de «al iniciar Talos».",
    siguiente: "Siguiente nivel",
    verCertificado: "Ver mi certificado",
    verMapa: "Mapa",
    lineaTiempo: "Línea de tiempo",
    codigoTitulo: "Tu programa en C++ (Arduino)",
    codigoNota: "Es lo que escribirías en el Arduino IDE. Cada bloque se vuelve una línea.",
    modoMovil: "Mueve los bloques con el dedo; el simulador está debajo.",
  },
  prologo: {
    titulo: "Prólogo · La placa de Talos",
    meta: "Toca cada parte de la placa",
    intro: "Esta es la placa Arduino UNO: el cerebro de Talos. Toca cada parte para descubrir qué hace.",
    hefesto: "Toca las 6 partes brillantes. ¡Un cerebro que no conoces no se puede reparar!",
    partes: [
      { id: "usb", nombre: "Puerto USB", texto: "Por aquí llega la energía y se carga tu programa desde la computadora." },
      { id: "chip", nombre: "Microcontrolador", texto: "Es el cerebro: lee el programa y lo ejecuta, una instrucción a la vez." },
      { id: "digitales", nombre: "Pines digitales (0–13)", texto: "Pueden estar en ALTO (5 V, encendido) o en BAJO (0 V, apagado). Aquí conectas LEDs, botones y el buzzer." },
      { id: "analogicos", nombre: "Pines analógicos (A0–A5)", texto: "Leen valores de 0 a 1023, como un sensor de luz. No solo «sí o no»: también «cuánto»." },
      { id: "5v", nombre: "5V", texto: "Entrega 5 voltios: la «presión» que empuja la corriente por el circuito." },
      { id: "gnd", nombre: "GND (tierra)", texto: "El camino de regreso. Sin él la corriente no puede volver y no hay circuito." },
    ],
    circuito: {
      titulo: "Cierra el circuito",
      texto: "La corriente sale de 5V, pasa por una resistencia (que cuida al LED), enciende el LED y regresa por GND. Toca las piezas en ese orden.",
      piezas: [
        { id: "5v", nombre: "5V" },
        { id: "res", nombre: "Resistencia 220 Ω" },
        { id: "led", nombre: "LED" },
        { id: "gnd", nombre: "GND" },
      ],
      orden: ["5v", "res", "led", "gnd"],
      mal: "Ese no es el siguiente paso. Sigue el camino de la corriente: sale de 5V y regresa a GND.",
      bien: "¡Circuito cerrado! La corriente fluye y el LED se enciende.",
    },
    seguir: "Continuar",
  },
  cierre: {
    titulo: "Cierre · Talos despierta",
    meta: "Tu código real",
    texto: "Talos ya ve, siente, canta y vigila. Todo lo hiciste con bloques; esto es lo que verías en un Arduino de verdad: C++.",
    consejo: "Puedes probar este mismo código sin comprar nada en Tinkercad Circuits (gratis), o cargarlo en un Arduino UNO con el Arduino IDE.",
    tinkercad: "Abrir Tinkercad Circuits",
    tinkercadUrl: "https://www.tinkercad.com/circuits",
    ide: "Descargar Arduino IDE",
    ideUrl: "https://www.arduino.cc/en/software",
    codigo: `// Talos vigila — programa completo para Arduino UNO
#include <Servo.h>

Servo brazo;

void setup() {
  pinMode(13, OUTPUT);   // LED rojo
  pinMode(8, OUTPUT);    // buzzer
  brazo.attach(6);       // servo
}

void loop() {
  int luz = analogRead(A0);   // 0 a 1023

  if (luz < 400) {            // de noche
    digitalWrite(13, HIGH);
    tone(8, 880, 300);
    brazo.write(90);
  } else {                    // de día
    digitalWrite(13, LOW);
    brazo.write(0);
  }
  delay(300);
}
`,
    kit: "Kit opcional: Arduino UNO, protoboard, cable USB, LEDs rojo/amarillo/verde con resistencias de 220 Ω, botón con resistencia de 10 kΩ, buzzer pasivo, fotorresistencia con resistencia de 10 kΩ, servo SG90 y cables jumper.",
    terminar: "Terminar",
  },
};
