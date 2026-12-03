# Bitácora de Ágora (trabajo nocturno)

> Lo leo primero mañana. Se va actualizando al terminar cada fase.
> Rama de trabajo: `agora` (no se tocó `main`, ni GitHub, ni Vercel).

## Estado general

| Fase | Estado |
|---|---|
| 2 · El arbolito que aprendió a ver | ✅ Terminada (`available: true`) — falta que tú pruebes la cámara real y MobileNet real (ver «Cómo probar») |
| 3 · El despertar de Talos | ✅ Terminada (`available: true`) — falta que pruebes el sonido (buzzer) y el código C++ en un Arduino real |
| 4 · Expediente 8327 | ✅ Terminada (`available: true`) — falta tu revisión de textos y dificultad |
| 5 · Contador de impacto (apagado) | ✅ Programado y APAGADO — falta que me des las claves para encenderlo |
| Repaso final | ✅ Hecho (ver sección al final) |

## Fase 2 · El arbolito que aprendió a ver

### Qué se hizo
- Portada (diseño ArbolitoPortada), **aviso de privacidad antes de la cámara** («tus fotos nunca salen de tu compu y se borran al cerrar»), pantalla de «cargando» y mapa de niveles.
- Prólogo (píxeles/RGB con zoom y quiz), niveles 1 a 5, jefe final (4 señales en orden contra reloj, 90 s), cierre (reflexión + enlace a Teachable Machine) y bonus con Arduino real por Web Serial (con código de ejemplo y botón de copiar).
- Si no hay permiso o no hay cámara → se ofrece el **modo sin cámara** (dibujos propios hechos con canvas: estrellas, esferas, campanas, un cubo «raro» y fondos). Nada sacado de internet.
- Cada nivel termina con la `VictoryScreen` y guarda en el sistema de progreso; el cierre lleva al certificado del curso.
- TensorFlow.js, MobileNet y KNN se cargan con `import()` solo dentro de este curso, con pantalla de «cargando».

### Decisiones que tomé por mi cuenta
1. **Una sola página por curso** (`/agora/arbolito`) con estado interno (portada → aviso → mapa → nivel → victoria) en vez de una ruta por nivel. Más simple y mantiene en memoria el modelo entre niveles.
2. **MobileNet ligera = v1 con alpha 0.25 (~2 MB)**, descargada por la librería oficial desde TensorFlow Hub/Kaggle en el navegador de cada persona (no hay fotos involucradas en esa descarga). No la alojé en el repo porque en este entorno no pude descargar un archivo de pesos válido.
3. **Plan B si MobileNet no baja** (sin internet, red escolar con filtros): un extractor de «forma» propio (silueta + radios del contorno) alimenta el mismo KNN. Se muestra un aviso naranja «Modo básico». Así el curso nunca queda roto.
4. **Fotos de entrenamiento**: se guardan solo en memoria (vectores numéricos), nunca en disco ni en servidor.
5. **Metas por nivel**:
   - Nivel 1: 15 fotos por clase (≈30 en total). Nivel 2: encender el árbol con la señal. Nivel 3: lograr las 3 acciones (luces, apagar, fiesta). Nivel 4: ≥2 condiciones nuevas con ≥8 fotos + (con cámara: repetir las 3 acciones; sin cámara: «examen sorpresa» ≥70%). Nivel 5: el umbral elegido debe quedar a ≤1 error del mejor posible con el modelo (con cámara la persona graba 10 «sí» y 10 «no»; sin cámara hay bandeja automática).
   - Jefe: 90 s; ≥40 s restantes = 3★, ≥20 s = 2★, si no 1★.
   - Estrellas de los demás niveles: por pistas (0 pistas 3★, 1 pista 2★, 2+ pistas 1★), además de los −10 XP por pista.
6. **Botón «Continuar (1 estrella)»** aparece tras 4 min en niveles 2–jefe si la meta no se cumple, para que nadie se quede atorado por un modelo malo/cámara mala.
7. **Textos del curso en español** en `src/lib/agora/content/arbolito.ts` (un archivo, listo para duplicar en inglés). Los textos de interfaz (botones, avisos) sí están en `es.json` y `en.json` (`agora.arbolito`, `agora.mapa`).
8. **Bonus sin Arduino**: modo «simulado» que muestra los comandos que mandaría; da 1★ en vez de 3★. El bonus no cuenta para el certificado.
9. Instalé: `@tensorflow/tfjs`, `@tensorflow-models/mobilenet`, `@tensorflow-models/knn-classifier` (del plan), `blockly`, `sql.js`, `codemirror`, `@codemirror/lang-sql`, `@codemirror/state`, `@codemirror/view` (del plan; los de Talos y Expediente se usan en las fases 3 y 4) y `@types/sql.js` (tipos).

### Cómo probar (lo que yo NO pude probar)
- **Cámara real y MobileNet real**: en mi entorno no hay cámara real ni acceso a TensorFlow Hub. Probé con cámara falsa de Chromium (el flujo de video, grabar, entrenar funcionan) y con el extractor de respaldo. Prueba tú: abre `/es/agora/arbolito` → «Entendido, encender mi cámara» → Nivel 1, graba mano abierta / nada → Nivel 2, entrena y prueba. Si abajo sale el aviso naranja «Modo básico», es que MobileNet no se pudo descargar (revisa red).
- **Permiso de cámara denegado**: el código ofrece el modo sin cámara, pero no pude simular el rechazo del permiso en mi navegador de pruebas. Pruébalo negando el permiso.
- **Arduino real (Web Serial)**: no tengo Arduino aquí. Necesitas Chrome/Edge, Arduino UNO con la tira WS2812B, el código del botón «Ver código para Arduino», y en el bonus pulsa «Conectar Arduino». Manda `0` (apagar), `1` (luces), `2` (fiesta) a 9600 baudios.


## Fase 3 · El despertar de Talos

### Qué se hizo
Portada, mapa, prólogo (placa Arduino interactiva + cerrar el circuito 5V→resistencia→LED→GND), niveles 1–6 (ojo, latido, señales, tacto, voz, vista), jefe final (vigilancia: sensor + LED + alarma + servo), cierre (código C++ completo + enlaces a Tinkercad Circuits y Arduino IDE), botón «</> C++» en cada nivel y certificado al terminar. Verifiqué con navegador automatizado que cada nivel se supera con una solución real (bloques cargados) y que una solución incorrecta NO pasa; el recorrido completo (prólogo → cierre → certificado) funciona con progreso vacío.

### Decisiones que tomé por mi cuenta
1. **Blockly 13** con bloques propios en español (`src/lib/agora/talos/blocks.ts`). Los archivos de medios de Blockly (íconos de zoom/papelera) los copié a `public/agora/blockly-media/` para no depender de un servidor externo.
2. **Simulador propio sin `eval`**: un intérprete recorre el JSON de Blockly (`simulator.ts`) en tiempo virtual (velocidad ×1/×2/×4), registra cada cambio de pin/tono/servo y la misión se revisa sobre ese registro (`levels.ts`). Así hay varias soluciones válidas.
3. **Generador de C++ propio** (`program.ts`): `al iniciar` → `setup()`, el bloque `por siempre` → `loop()`.
4. **Pines**: LED rojo 13, amarillo 12, verde 11, botón 2, sensor de luz A0 (umbral ≈400), buzzer 8, servo 6.
5. **Estrellas** = el mínimo entre las de bloques usados (p. ej. nivel 1: ≤1 bloque 3★, ≤2 bloques 2★) y las de pistas (0/1/2+ → 3/2/1★). Cada pista −10 XP.
6. **Modo «A mano»** en niveles con botón o sensor de luz: corre el programa sin misión y puedes presionar el botón / mover el deslizador.
7. En pantallas angostas la caja de bloques se vuelve una categoría «Bloques» que se abre al tocarla (la fija tapaba el área de trabajo).
8. Textos del curso en `src/lib/agora/content/talos.ts` y `levels.ts` (solo español por ahora).
9. El botón de pruebas `window.__talosLoad` del editor solo existe fuera de producción.

### Cómo probar
- **Buzzer (sonido)**: no pude oír el audio en mi entorno. En el nivel 5 (La voz) arma «repetir 2 veces» con tres «sonar nota» (262, 330, 392) y pulsa PROBAR: debe sonar un tono cuadrado suave.
- **Arduino real**: el código del botón «</> C++» y el del cierre están pensados para Arduino UNO con el cableado del kit (ver cierre). No lo cargué en una placa real; pégalo en Tinkercad Circuits para comprobarlo.
- Móvil: arrastrar bloques con el dedo se probó solo con emulación de pantalla (no con un teléfono real).


## Fase 4 · Expediente 8327

### Qué se hizo
Portada, tablero de pistas (sospechosos + notas + lista de pistas), terminal SQL, Caso 0 y pistas 1–5, acusación, bonus (consultas anidadas) y certificado. Recorrido completo verificado con navegador automatizado: se resolvió cada paso con la consulta correcta, se comprobó que una consulta incorrecta se marca mal, la acusación equivocada falla y la correcta termina el curso, y se obtiene el certificado.

### Decisiones que tomé por mi cuenta
1. **No hay Python/Faker en el entorno**: la base ficticia (128 personas, 769 accesos, 42 testimonios, 108 compras, 12 equipos, 14 registros de cámaras) la genera un script de Node con listas de nombres propias y semilla fija: `node scripts/agora/generar-caso.mjs` → `public/agora/caso/evento.db`. Todos los nombres y equipos son inventados.
2. **sql.js** (SQLite en el navegador): el script y la `.wasm` se copian a `public/agora/caso/` y se cargan SOLO dentro del curso. La app solo permite consultas de lectura (una sentencia que empiece con SELECT/WITH).
3. **La historia (solución)**: el robot desapareció a las 22:47 del pit 3; la cámara estuvo apagada 22:40–23:02; el único dentro en ese lapso fue **Leo Duarte** (entró 22:41, salió 22:49) → culpable. En el **bonus**, **Iván Robles** compró el carrito plegable y espió el pit 3 → quien lo planeó. Sofía, Karla y Dante tienen coartada por hora de salida.
4. **Validador**: cada paso compara el resultado (columnas, filas y valores; el orden solo cuando hay ORDER BY) contra la consulta de referencia, y exige las palabras clave del tema (p. ej. BETWEEN, JOIN) para que no se pueda «copiar la respuesta» con un SELECT literal. Mensajes de error de SQL traducidos al español.
5. **Verificación**: `node scripts/agora/verificar-caso.mjs` comprueba que las referencias dan el resultado esperado, que las consultas incorrectas típicas NO pasan, que una respuesta literal no pasa y que la historia (culpable, cerebro) sale de los datos. Corre limpio.
6. Todo el contenido (misiones, ayudas, manual) está en `src/lib/agora/caso/niveles.json`; textos de interfaz en `src/lib/agora/content/caso.ts`.
7. En el diseño `accesos` mostraba nombres; yo usé `persona_id` (para que JOIN tenga sentido). El Agente Bit dice qué id es quién al resolver «Los gafetes».
8. Estrellas: por pistas (0/1/2+ → 3/2/1★); en la acusación también cuentan los intentos fallidos. El «Agente Bit» y Dante Olvera no tenían arte en `personajes/`: dibujé a Bit (SVG propio, original) y Dante usa una silueta.
9. `eslint.config.mjs`: se ignora `public/agora/caso/**` (el sql.js de terceros) para que el lint no falle por código ajeno.

### Cómo probar
Abre `/es/agora/caso` → ABRIR EXPEDIENTE → IR A LA TERMINAL. Atajo: Ctrl+Enter ejecuta. Para ver las respuestas de cada paso: `src/lib/agora/caso/niveles.json` (campo `referencia`). Acusación: escribe «Leo Duarte».


## Fase 5 · Contador de impacto anónimo (APAGADO)

### Qué cuenta exactamente
**Solo cuántas personas terminan cada curso** (un número por curso: talos, caso, arbolito). Se envía únicamente el id del curso, una vez por navegador y por curso, en el momento en que se gana la insignia del curso. **No** se envía ni guarda nombre, correo, IP, progreso, XP, estrellas, fotos ni nada más. Quien borra su localStorage o usa otro navegador volvería a contarse (es un conteo aproximado, sin cuentas).

### Cómo está hecho
- `src/lib/agora/impact.ts` (cliente) y `src/app/api/agora/impacto/route.ts` (servidor: `POST` suma 1; `GET` devuelve los 3 números, listo para mostrarlos en el futuro). Se engancha en `LevelFinish.tsx`.
- **Apagado por defecto**: sin las variables de abajo, el navegador no hace ninguna petición, `POST` responde 204 sin hacer nada y `GET` responde `{"enabled":false}`. Lo probé en ambos estados (apagado, y «encendido» con una URL falsa → 502; curso inválido → 400; otro origen → 403).
- No puse ninguna clave en el código ni creé cuentas ni servicios.

### Qué necesito de ti para encenderlo
1. Crear una base **Upstash Redis** (plan gratis) — o «Vercel KV/Upstash» desde Vercel — y copiar su **REST URL** y **REST TOKEN**.
2. En Vercel → Settings → Environment Variables (Production), agregar:
   - `AGORA_IMPACT_ENABLED` = `true`
   - `AGORA_IMPACT_REDIS_URL` = (REST URL)
   - `AGORA_IMPACT_REDIS_TOKEN` = (REST TOKEN)
   - `NEXT_PUBLIC_AGORA_IMPACT` = `true` (esta se «hornea» al construir: hace falta un nuevo deploy)
3. Volver a desplegar. Para ver los números: abrir `/api/agora/impacto` (devuelve `{"enabled":true,"completados":{"talos":N,"caso":N,"arbolito":N}}`).
No lo mostré en pantalla: queda como decisión tuya (y conviene avisarlo en el aviso de privacidad del sitio al activarlo).


## Repaso final
- Revisé con navegador (escritorio 1280×720 y móvil 390×844) todas las pantallas de Ágora: inicio, cursos, progreso, ajustes, certificados (3), y los 3 cursos, en `/es` y `/en` (inicio y cursos): sin desbordes horizontales, sin errores de página y todos los enlaces internos apuntan a rutas existentes.
- Recorrido completo con progreso vacío (prólogo → cierre/acusación → certificado) verificado en **Talos** y **Expediente 8327**. En **Arbolito** verifiqué el recorrido hasta el cierre en fases anteriores y el certificado con progreso completo; el código de registro de niveles es el mismo (`LevelFinish`).
- Sitio original: solo cambiaron, desde el principio de Ágora, la entrada en `Header.tsx`, `site-data.ts`, el layout `[locale]` (fuentes/metadata) y los textos en `es.json`/`en.json`; ninguna página existente se modificó.
- Arreglos: el botón «Siguiente nivel» ya no se parte en dos líneas; la etiqueta de accesibilidad del cubo gris en Arbolito.
- Pendiente / dudas: la pantalla de victoria a 1280×720 queda un poco más alta que la ventana (diseño de la Fase 1; hay que hacer scroll); sonido del buzzer, cámara real y Arduino real sin probar en hardware; textos de Talos/Expediente solo en español.


## Ronda de arreglos de Talos (editor, certificado, victoria, simulador, seguridad)
A petición tuya, después del repaso final: barra gris del editor de Blockly (preflight de Tailwind ponía `display:block` a los `svg` de Blockly), botón «Limpiar» con confirmación y Ctrl+Z, LEDs con su color aunque estén apagados, certificado con nombre en una línea que se encoge sola, victoria compacta en pantallas bajas, C++ del Jefe guardado aparte (`agora.talos.programaJefe`, sin tocar `AgoraProgress`), y cabeceras de seguridad (CSP, `/api/contact` con límites) en `next.config.ts` — esto último afecta **todo el sitio**, no solo Ágora. 7 commits sobre `fcfa55d`, verificados con `npm run start` en local (sin errores de CSP en `/es/agora/talos`, `/es/agora/caso`, `/es/agora/arbolito`). Detalle completo en `HANDOFF.md` §4.7.


## Certificado con nombre fijo + contador de certificados + panel admin (2026-12-03)
Consolidé el trabajo que venía de varios lugares (esta terminal, la web de Claude Code, un chat aparte) sobre `origin/agora` y publiqué ya los arreglos de Talos a `main`. Luego, en 3 commits sobre `agora`:

- **Parte A — nombre fijo del certificado:** clave nueva de localStorage `agora.certificados` (aparte de `AgoraProgress`, sin migración) con `{folio, nombre, enviado}` por curso. La primera vez que se pulsa «Descargar PDF» se pide confirmar el nombre en pantalla (sin `alert`/`confirm` del navegador); al confirmar, el nombre queda fijo y el campo pasa a solo lectura. El candado solo vale mientras el folio guardado sea igual al folio actual del curso — si alguien reinicia su progreso (que también borra `agora.certificados`) y rehace el curso, obtiene folio nuevo y puede volver a escribir su nombre.
- **Parte B — contador de certificados:** `src/lib/agora/impacto-server.ts` reúne la lógica de servidor (antes solo en la ruta): ahora cuenta también certificados ÚNICOS por folio (`SADD`/`SCARD`, aparte del conteo de cursos terminados), exige `Origin` = host (antes, si faltaba, dejaba pasar — ya corregido), y limita a 20 avisos por hora por IP guardando solo el hash SHA-256 (con sal `AGORA_IMPACT_SALT`) en Redis con expiración. Acepta las credenciales con los nombres propios o con los que Vercel/Upstash ya ponen solos (`UPSTASH_REDIS_REST_URL/TOKEN`, `KV_REST_API_URL/TOKEN`). Sigue apagado por defecto.
- **Parte C — panel privado:** `/[locale]/agora/admin` muestra, por curso, cursos terminados y certificados emitidos, el total y la hora de consulta; dice claramente si el contador está apagado. Protegido con autenticación básica en `src/proxy.ts` (`AGORA_ADMIN_USER`/`AGORA_ADMIN_PASSWORD`, comparación en tiempo constante); sin esas variables, la ruta responde 404. Página dinámica, `noindex`, sin enlaces desde el sitio ni el menú.

Probado en local sin ninguna variable de entorno: el certificado se descarga, el nombre se fija tras confirmar y persiste al recargar, el aviso al contador no manda ninguna petición (ni rompe nada) con el contador apagado, «Reiniciar progreso» borra `agora.certificados`, `/es/agora/admin` y `/agora/admin` responden 404, y no hay errores de Content-Security-Policy en consola. `npm run build` y `npm run lint` pasan limpios.
