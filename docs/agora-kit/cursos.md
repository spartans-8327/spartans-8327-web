# Ágora Spartans · Estructura de los 3 cursos

Los 3 cursos son **independientes**: se pueden tomar en cualquier orden y ninguno bloquea a otro. Cada uno dura alrededor de 1 hora y entrega su propio certificado.

## Mecánicas compartidas

- **Mapa de niveles:** los niveles de cada curso se desbloquean en orden; los cursos no.
- **XP y estrellas:** de 1 a 3 estrellas por nivel, según intentos, bloques o consultas usadas.
- **Pistas con costo:** pedir una pista resta 10 XP.
- **Rango por curso:** Aprendiz → Agente → Leyenda.
- **XP global:** se suma entre los 3 cursos y se muestra arriba, pero no desbloquea nada.
- **Insignias:** una por curso (Forjador de Talos, Detective de datos, Entrenador de IA) y una bonus, Leyenda del Ágora, por terminar los 3.
- **Certificado por curso:** con el nombre que la persona escribe al final; descargable en PDF. El nombre no se guarda en ningún servidor.
- **Progreso guardado en el navegador** (localStorage), sin crear cuenta.
- **Contador de impacto (después):** solo números anónimos de cuántas personas terminan cada curso.

---

## Curso · El despertar de Talos
Arduino con programación en bloques · 10 años en adelante · ~75 min · color principal `#a8432a`

**Historia:** Talos, el robot de bronce de la mitología griega, lleva siglos apagado. Como aprendiz de Hefesto, lo reactivas sistema por sistema.

| Nivel | Min | Qué hace quien juega | Aprende |
|---|---|---|---|
| Prólogo | 5 | Toca cada parte de la placa | Qué es Arduino, pines, 5V, GND, circuito cerrado |
| 1. El ojo | 7 | Enciende un LED en el pin 13 | Salida digital |
| 2. El latido | 8 | Enciende, espera, apaga y repite | Bucle, tiempos de espera |
| 3. Las señales | 10 | Semáforo de 3 LEDs | Secuencias, varios pines |
| 4. El tacto | 10 | El LED responde a un botón | Entrada digital, si / si no |
| 5. La voz | 10 | Melodía con buzzer | Tonos, repetir N veces, variables |
| 6. La vista | 10 | Se enciende al oscurecer | Sensor de luz (0 a 1023), umbral |
| Jefe final | 12 | Talos vigila: sensor, alarma y servo | Combinar entradas y salidas |
| Cierre | 3 | Certificado y código C++ completo | Puente al Arduino real |

**Herramientas:** Blockly (editor de bloques), generador propio de C++ para el botón "Ver código", simulador propio en JavaScript (LEDs, botón, sensor de luz con deslizador, servo animado, buzzer con Web Audio) que revisa solo si se cumplió la misión. Al terminar: enlaces a Tinkercad Circuits y Arduino IDE.

**Kit físico opcional:** Arduino UNO, protoboard, cable USB, LEDs rojo/amarillo/verde con resistencias de 220 Ω, botón con resistencia de 10 kΩ, buzzer pasivo, fotorresistencia con resistencia de 10 kΩ, servo SG90, cables jumper.

---

## Curso · Expediente 8327: el robot desaparecido
SQL desde cero · 14 años en adelante · ~68 min (+7 bonus) · color principal `#6a2c8c`

**Historia:** la noche antes de la final regional desaparece el robot campeón del pit 3. La evidencia es la base de datos del evento.

| Pista | Min | Qué hace quien juega | Aprende |
|---|---|---|---|
| Caso 0 | 8 | Explora las tablas | Base de datos, tabla, fila, columna, SELECT |
| 1. El reporte | 8 | Filtra el reporte del pit | WHERE, elegir columnas |
| 2. Los testigos | 10 | Encuentra testigos con datos incompletos | LIKE, ORDER BY, LIMIT |
| 3. Los gafetes | 10 | ¿Quién entró al pit entre 22:00 y 23:00? | AND, OR, BETWEEN |
| 4. El patrón | 12 | ¿Quién escaneó su gafete de más? | COUNT, GROUP BY, HAVING |
| 5. Cruzar pistas | 15 | Une gafetes, personas y cámaras | JOIN |
| Acusación | 5 | Escribe el nombre del culpable | — |
| Bonus | 7 | ¿Quién lo planeó? | Consultas anidadas |

**Herramientas:** sql.js (SQLite en el navegador), CodeMirror (editor con colores), script de Python con Faker para generar cientos de registros ficticios, validador que compara el resultado con el esperado y desbloquea la pista.

**Base de datos (6 tablas):** personas, equipos, accesos, camaras, testimonios, tienda. Todos los nombres son inventados; ningún equipo ni persona real de FTC.

**Sospechosos:** Iván Robles (mentor del equipo rival), Sofía Mena (jueza), Leo Duarte (voluntario, gafete azul), Karla Ibarra (capitana del equipo campeón) y uno bloqueado. Ayudante: Agente Bit, robot policía.

---

## Curso · El arbolito que aprendió a ver
Visión artificial · 11 años en adelante · ~70 min (+15 bonus) · color principal `#1f6b45`

**Historia:** es 24 de diciembre y el arbolito de la plaza no enciende. Lucero, un robot esfera navideña, tiene cámara pero no entiende lo que ve. Tú le enseñas.

| Nivel | Min | Qué hace quien juega | Aprende |
|---|---|---|---|
| Prólogo | 5 | Zoom a una foto hasta ver sus números | Píxeles, RGB |
| 1. Primeras clases | 8 | Graba ~30 fotos de "mano arriba" y "nada" | Clases, datos de entrenamiento |
| 2. Enséñale a ver | 10 | Entrena y enciende el árbol en vivo | Entrenar, predecir, % de confianza |
| 3. Más luces | 12 | 4 clases: mano abierta, puño, dos dedos, nada | Varias clases |
| 4. El modelo se equivoca | 12 | Otra persona, otra luz u otro fondo, y falla. Lo arregla | Sesgo, datos variados |
| 5. Sin falsas alarmas | 8 | Ajusta el umbral de confianza | Falsos positivos y negativos |
| Jefe final | 10 | 4 señales en orden contra reloj | Todo junto |
| Cierre | 5 | Reflexión: ¿dónde ayudaría la visión artificial en tu comunidad? | Pensamiento crítico |
| Bonus | +15 | Enciende un arbolito real con Arduino | IA conectada a hardware |

**Herramientas:** TensorFlow.js, MobileNet (modelo preentrenado), KNN Classifier de TensorFlow.js, API de cámara del navegador (getUserMedia), canvas, Web Serial para el bonus (solo Chrome y Edge). Al terminar: enlace a Teachable Machine.

**Modo sin cámara:** banco de imágenes propio (dibujos de estrellas, esferas, campanas).

**Privacidad:** las fotos nunca salen de la compu y no se guardan al cerrar. Se avisa en pantalla antes de encender la cámara.

**Kit físico opcional (bonus):** Arduino UNO con cable USB y tira LED WS2812B corta (8 a 10 LEDs) o LEDs de colores con resistencias de 220 Ω; librería Adafruit NeoPixel.
