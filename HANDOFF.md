# HANDOFF · ÁGORA SPARTANS

> Una noche, el usuario se fue a dormir y pidió que Ágora —tres cursos STEM gratuitos y gamificados para el sitio de su equipo de robótica— quedara terminada al amanecer. Este documento recoge lo que pasó desde entonces, para que el siguiente Claude retome exactamente donde quedamos.

- **Repositorio:** `spartans-8327/spartans-8327-web` (cloud: `/home/user/spartans-8327-web`; también se trabajó desde una terminal local Windows, `C:\Users\andim_l27m\Desktop\spartans-8327-web`)
- **Rama de trabajo:** `agora` — actualizado al escribir esto (2026-12-03): ver §4.8. `main` está al día con los arreglos de Talos (fast-forward desde `agora` en `a964e58`); el certificado con nombre fijo + contador de certificados + panel admin (3 commits nuevos sobre `agora`) **todavía no se mergeó a `main`** — queda pendiente que el usuario confirme.
- **Idioma de trabajo con el usuario:** español
- **Nota de procedencia:** hechos marcados ✅ se verificaron en el código o con pruebas durante la sesión; ⚠️ son hipótesis o cosas no probadas; ❓ no se pudo recuperar. Una parte del historial más antiguo (Fases 1–2) llegó solo como resumen comprimido, no como transcripción; donde ese resumen es la única fuente, se indica.

---

## 1. CONTEXTO GENERAL

### Qué es Ágora
**Ágora Spartans** (`/agora`, en `/es/agora` y `/en/agora`) es la sección de cursos STEM gratuitos y gamificados dentro del sitio web del equipo **Spartans #8327** (FIRST Tech Challenge, CBTis 203). Sin cuentas ni datos personales; el progreso vive en `localStorage`.

### Los 3 cursos (independientes, cualquier orden; dentro de cada curso los niveles se desbloquean en orden)
| Curso | id | Tema | Color | Estado |
|---|---|---|---|---|
| El despertar de Talos | `talos` | Arduino con bloques (Blockly) | `#a8432a` | ✅ terminado, `available: true` |
| Expediente 8327: el robot desaparecido | `caso` | SQL desde cero (sql.js) | `#6a2c8c` | ✅ terminado, `available: true` |
| El arbolito que aprendió a ver | `arbolito` | Visión artificial (TF.js/MobileNet/KNN) | `#1f6b45` | ✅ terminado, `available: true` |

Mecánicas compartidas: estrellas por nivel, XP (cada pista −10 XP), rangos, insignias (una por curso + «Leyenda del Ágora» por terminar los 3), pantalla de victoria por nivel, certificado PDF por curso con folio único.

### Fuente de verdad del contenido y decisiones
- `docs/agora-kit/LEEME.md` (decisiones, paleta, tipografías), `docs/agora-kit/cursos.md` (contenido de los 3 cursos), `docs/agora-kit/disenos/*.dc.html` (diseños de referencia), `docs/agora-kit/personajes/` (SVG originales).
- `CLAUDE.md` (raíz) y `AGENTS.md` (reglas de esta versión de Next.js: **leer `node_modules/next/dist/docs/` antes de escribir código específico de Next**).
- `docs/agora-bitacora.md`: bitácora que el usuario lee primero («Mañana lo leo primero»). **Mantenerla actualizada.**

### Público
Estudiantes de 10+ (Talos), 14+ (Expediente), 11+ (Arbolito); mucha gente entra desde el celular → todo responsive.

### Restricciones del proyecto (de `CLAUDE.md`, no negociables)
- Trabajar en la rama `agora`; no tocar páginas existentes del sitio ni `Header.tsx`/`Footer.tsx` más allá de la entrada de navegación.
- Pasos chicos: tras cada uno verificar con dev/build, `npm run build` y `npm run lint` limpios, commit claro. Subir la rama cuando una FASE esté lista (no cada paso).
- **Nunca hacer merge de `agora` a `main`** sin que el usuario lo pida explícitamente. Nunca push a `main`.
- Nunca subir `.env.local` ni poner claves en el código.
- Todos los personajes/dibujos deben ser originales (nada de películas, series o marcas).
- Herramientas de prueba se ocultan con `if (process.env.NODE_ENV === "production") return null;` (o se condicionan a `NODE_ENV !== "production"`).

---

## 2. ESTADO ACTUAL

### Fase exacta
Todas las fases del encargo nocturno están **terminadas**: Fase 2 (Arbolito), 3 (Talos), 4 (Expediente), 5 (contador, apagado), el repaso final y la ronda de arreglos de Talos (§4.7) — y ya están en **`main`** (fast-forward `fcfa55d` → `a964e58`, con autorización explícita del usuario). Ahora (§4.8) se agregó certificado con nombre fijo, contador de certificados emitidos y panel privado `/agora/admin`, en 3 commits sobre `agora`, **pendientes de mergear a `main`** (el usuario decide cuándo).

### Último avance
§4.8: certificado con nombre fijo (localStorage aparte, `agora.certificados`), contador de certificados por folio único, panel `/agora/admin` con autenticación básica. 3 commits sobre `a964e58`. Verificado localmente con `npm run start` sin variables de entorno: build y lint pasan, certificado se descarga y fija el nombre, `/es/agora/admin` da 404, sin errores de CSP.

### Qué funciona (verificado ✅)
- Talos: los 7 niveles con solución real (programas de bloques cargados vía `window.__talosLoad` en dev) pasan; soluciones incorrectas fallan; recorrido completo prólogo→cierre→certificado.
- Expediente: recorrido completo con consultas de referencia (Caso 0 → pistas 1–5 → acusación «Leo Duarte» → certificado), bonus, consultas incorrectas rechazadas, acusación equivocada rechazada. `node scripts/agora/verificar-caso.mjs` pasa.
- Arbolito: recorrido sin cámara L1→jefe→cierre (en la fase 2); cámara falsa de Chromium funciona.
- Páginas de Ágora (inicio, cursos, progreso, ajustes, certificados, 3 cursos) sin desbordes horizontales en 1280×720 y 390×844; enlaces internos válidos (revisión previa a los arreglos; ⚠️ no se repitió completa tras la ronda de arreglos).
- Contador de impacto: apagado verificado (POST→204, GET→`{"enabled":false}`); simulando «encendido» con URL falsa → 502; curso inválido → 400; otro origen → 403.
- `/api/contact`: cuerpo no objeto → 400; nombre de 101 caracteres → 413.

### Parcialmente implementado / sin probar
- ⚠️ **No probado tras los arreglos:** certificado con nombre de 60 caracteres (encogimiento de letra), fecha tomada de `completedAt`, barra «Probando… %», botón «Continuar» de la portada de Talos, C++ propio del Jefe en el Cierre (clave `agora.talos.programaJefe`), «Limpiar» con confirmación y Ctrl+Z, CSP con `VERCEL_ENV=preview` (vercel.live) y `upgrade-insecure-requests` en Vercel.
- ⚠️ Móvil real: solo emulación de pantalla; arrastrar bloques con el dedo no se probó en teléfono.
- ⚠️ Permiso de cámara denegado: el código ofrece modo sin cámara, pero no se pudo simular el rechazo en headless.
- Textos de Talos y Expediente **solo en español** (los de Arbolito tienen parte en `es.json`/`en.json`).
- Pequeño pendiente de Arbolito: no se probó un recorrido real completo hasta el certificado en esa fase (el certificado de Arbolito sí se renderizó con progreso sembrado); el código de registro (`LevelFinish`) es compartido y funciona en Talos/Caso.

### Sin probar en hardware real
Audio del buzzer (Web Audio), cámara real + MobileNet real (en el sandbox tfhub/kaggle están bloqueados; se usó cámara falsa y el extractor de respaldo), Arduino real por Web Serial (Arbolito bonus), código C++ en una placa real.

### Qué bloquea el avance
Nada técnico. Dependencias externas: (1) el usuario debe revisar la vista previa de Vercel; (2) para encender el contador de impacto necesita crear una base Upstash Redis y poner variables en Vercel (ver §7); (3) el archivo `talos-arreglos.bundle` que el usuario mencionó está en su máquina y **no era accesible** desde el entorno cloud (ver §5).

---

## 3. ARQUITECTURA Y TECNOLOGÍAS

### Stack
Next.js **16.5.0** (Turbopack en dev y build), React **19.3.0**, **next-intl** 4.14 (rutas `/es`, `/en`; `Link/useRouter` tipados desde `@/i18n/navigation`), TypeScript, Tailwind (con `@tailwindcss/turbopack`; el *preflight* afecta a svg/img), ESLint con `eslint-config-next` (reglas estrictas de react-hooks: sin `setState` sincrónico en efectos, sin refs/`Math.random` durante el render, salvo inicializadores perezosos de `useState`).

Librerías de Ágora: `@tensorflow/tfjs` 4.22, `@tensorflow-models/mobilenet` 2.1, `@tensorflow-models/knn-classifier`, `blockly` 13.5, `sql.js` 1.17 (+ `@types/sql.js`), `codemirror` 6 + `@codemirror/lang-sql`/`state`/`view`. Otras del sitio: `resend` (formulario de contacto).

No hay base de datos de servidor: progreso en `localStorage`; la base del Expediente es un SQLite estático (`public/agora/caso/evento.db`) leído en el navegador.

### Comandos
```bash
npm install
npm run dev            # next dev --turbopack
npm run build          # next build --turbopack  (debe pasar)
npm run lint           # eslint                   (debe pasar)
npm run start          # servidor de producción (puerto 3000; PORT=3100 npm run start para otro)
node scripts/agora/generar-caso.mjs    # regenera public/agora/caso/evento.db (+ copia sql.js)
node scripts/agora/verificar-caso.mjs  # verifica que solo las consultas correctas resuelven el caso
```
Tras cada `npm run build`, un servidor viejo puede quedar en el puerto: `pkill -f next` antes de reiniciar.

### Estructura relevante
```
src/app/[locale]/layout.tsx          ES el root layout (dinámico por [locale]); no hay app/layout.tsx
src/app/[locale]/agora/              layout (10 Google fonts con next/font SOLO aquí) + agora.css (CSS global de Ágora)
  talos/page.tsx  caso/page.tsx  arbolito/page.tsx  (renderizan TalosCourse/CasoCourse/ArbolitoCourse)
  cursos/  progreso/  ajustes/  certificado/[curso]/  admin/ (panel privado, protegido en src/proxy.ts)
src/app/api/agora/impacto/route.ts   contador anónimo (cursos terminados + certificados; apagado por defecto)
src/app/api/contact/route.ts         formulario de contacto (Resend)
src/proxy.ts                         next-intl + autenticación básica solo para /agora/admin
src/lib/agora/
  catalog.ts           COURSES (niveles, minutos, baseXp, available), computeLevelXp, HINT_XP_COST
  progress-storage.ts  AgoraProgress en localStorage, AGORA_PROGRESS_VERSION, `migrations`
  progress-context.tsx useAgoraProgress()
  certificates-storage.ts  candado de nombre del certificado (localStorage aparte, agora.certificados)
  impact.ts            reportCourseCompleted, reportCertificateIssued (apagados salvo NEXT_PUBLIC_AGORA_IMPACT=true)
  impacto-server.ts    lógica de servidor del contador (Redis, folios, rate limit) — la comparten route.ts y admin/page.tsx
  certificate-pdf.ts, use-scale-to-fit.ts
  course/use-level-clock.ts   cronómetro + pistas; starsFromHints (0→3★, 1→2★, 2+→1★)
  content/{arbolito,talos,caso}.ts    textos en español
  vision/{engine,trainer,use-camera,frames}.ts   (Arbolito)
  talos/{blocks,program,simulator,levels,audio}.ts
  caso/{db.ts,niveles.json,niveles.ts,comparar.mjs}
src/components/agora/
  HideOnAgora.tsx (oculta Header/Footer en /agora), AgoraNavBar, BackToSiteLink, VictoryScreen
  course/{LevelFinish,CourseMap}.tsx   compartidos por los 3 cursos
  arbolito/ talos/ caso/ certificado/ cursos/ portada/ progreso/
public/agora/{personajes,logos,blockly-media,caso}/
scripts/agora/{generar-caso.mjs,verificar-caso.mjs}
docs/agora-bitacora.md  docs/agora-kit/
```

### Arquitectura de Ágora (decisiones ya tomadas)
- `HideOnAgora` oculta Header/Footer usando el `usePathname` de `@/i18n/navigation` (sin prefijo de idioma). Pantallas sin menú del sitio necesitan `BackToSiteLink` o `AgoraNavBar`.
- Estilos propios por curso: `arbolito.css`, `talos.css`, `caso.css` (importados solo por su componente de curso); globales en `agora.css`.
- `metadataBase` en `[locale]/layout.tsx`: en producción usa `VERCEL_PROJECT_PRODUCTION_URL`; `VERCEL_URL` solo como respaldo (previews).
- Niveles (ids de `catalog.ts`): talos: `prologo, ojo, latido, senales, tacto, voz, vista, jefe, cierre`; caso: `caso0, reporte, testigos, gafetes, patron, cruzar-pistas, acusacion, bonus`(opcional); arbolito: `prologo, primeras-clases, ensename-a-ver, mas-luces, modelo-se-equivoca, sin-falsas-alarmas, jefe, cierre, bonus`(opcional). Curso completo = todos los niveles `required !== false`; el folio se genera una sola vez.
- `LevelFinish` registra el resultado una vez, predice insignia nueva, muestra `VictoryScreen`, y llama `reportCourseCompleted`.

### Talos (técnico)
- Blockly con 14 bloques propios en español (`blocks.ts`), zelos, caja de bloques fija en escritorio y categoría «Bloques» si `window.innerWidth < 560`. Medios de Blockly copiados a `public/agora/blockly-media/` (se pasa `media: "/agora/blockly-media/"`).
- Programa = JSON de Blockly (`serialization.workspaces.save`). **Sin `eval`**: `simulator.ts` es un intérprete asíncrono en tiempo virtual (×1/×2/×4), registra eventos (pin/tono/servo/entrada); `levels.ts` revisa **solo el registro de eventos** (varias soluciones válidas). `program.ts`: conteo de bloques, generador de C++ (`al_iniciar`→setup, `por_siempre`→loop).
- Pines: LED rojo 13, amarillo 12, verde 11, botón 2, luz A0 (umbral ≈400), buzzer 8, servo 6.
- Estrellas = mínimo entre estrellas por bloques (umbrales por nivel en `levels.ts`) y por pistas.
- Gancho de pruebas: `window.__talosLoad(state)` solo existe si `NODE_ENV !== "production"`.

### Expediente (técnico)
- sql.js: `sql-wasm.js` y `.wasm` (copias de `sql-wasm-browser.*`) en `public/agora/caso/`, cargados con `<script>` solo dentro del curso (no por bundler). `db.ts`: `openEventDb` (cacheada), `runQuery` (solo SELECT/WITH, una sentencia; errores SQLite traducidos), `readSchema`.
- `niveles.json` contiene TODO el contenido (misiones, `referencia`, `requiere` regex, `ayudas`, `incorrectas`, `filas`, `exito`, manual, pista). `comparar.mjs` es JS plano (.mjs) a propósito: lo comparten la app y el script de Node.
- Validación: mismas columnas (cantidad), mismas filas, valores (orden solo si `ordenado`), y palabras clave obligatorias (`requiere`) para impedir respuestas literales.
- Base: 6 tablas (`personas` 128, `equipos` 12, `accesos` 769, `camaras` 14, `testimonios` 42, `tienda` 108), generada con semilla fija (8327) por `generar-caso.mjs` (sin Python/Faker; nombres inventados). `accesos` usa `persona_id` (no nombre) para que JOIN tenga sentido.
- Solución de la historia: robot desaparece 22:47 del pit 3; cámara del pit 3 sin señal 22:40–23:02; solo **Leo Duarte** (id 3) estuvo dentro (22:41 entrada, 22:49 salida) → culpable. Bonus: **Iván Robles** (id 1) compró el «carrito plegable» y espió el pit 3 → quien lo planeó. Ids: 1 Iván, 2 Sofía, 3 Leo, 4 Karla, 5 Dante (sospechoso bloqueado hasta «Los gafetes»).
- CodeMirror (`SqlEditor.tsx`) con import dinámico; gancho `window.__casoSetSql` solo fuera de producción.

### Arbolito (técnico)
- Carga dinámica de TF.js/MobileNet(v1, alpha 0.25, timeout 20 s)/KNN solo dentro del curso con pantalla «cargando»; si falla, **extractor de silueta propio** (aviso «Modo básico»). KNN k=min(12,n). Fotos solo en memoria. Cámara con `getUserMedia`; Web Serial (`'0'/'1'/'2'` a 9600 baudios) con modo simulado. Banco de imágenes propio (canvas: estrellas, esferas, campanas).

### Seguridad (añadido en la ronda de arreglos)
`next.config.ts` → `headers()` para `/:path*`: CSP (`default-src 'self'`; script-src con `'unsafe-inline' 'wasm-unsafe-eval'`, `'unsafe-eval'` solo en dev; connect-src incluye `tfhub.dev`, `www.kaggle.com`, `storage.googleapis.com`; media/worker-src `'self' blob:`; frame-ancestors `'self'`; `upgrade-insecure-requests` solo si `VERCEL`; `https://vercel.live` solo si `VERCEL_ENV === "preview"`), más X-Frame-Options, X-Content-Type-Options, Referrer-Policy y Permissions-Policy (`camera=(self), serial=(self), microphone=(), geolocation=()`).

### Variables de entorno (solo nombres; sin valores)
`AGORA_IMPACT_ENABLED`, `AGORA_IMPACT_REDIS_URL` (o `UPSTASH_REDIS_REST_URL`/`KV_REST_API_URL`), `AGORA_IMPACT_REDIS_TOKEN` (o `UPSTASH_REDIS_REST_TOKEN`/`KV_REST_API_TOKEN`), `AGORA_IMPACT_SALT`, `NEXT_PUBLIC_AGORA_IMPACT` (contador de cursos terminados + certificados emitidos; ninguna está puesta); `AGORA_ADMIN_USER`, `AGORA_ADMIN_PASSWORD` (panel `/agora/admin`; sin ellas, 404; ninguna está puesta); `RESEND_API_KEY` (contacto, preexistente); `VERCEL`, `VERCEL_ENV`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL` (las pone Vercel).

---

## 4. HISTORIAL DE TRABAJO

### 4.1 Encargo original (mensaje único del usuario, en español)
«Me voy a dormir… avanza solo con Ágora toda la noche hasta terminar TODO… toma decisiones razonables siguiendo `docs/agora-kit/` y `CLAUDE.md`, y anótalas.» Orden: Fase 2 Arbolito → Fase 3 Talos → Fase 4 Expediente → Fase 5 contador de impacto → Repaso final; terminar una fase antes de la siguiente. Reglas de seguridad: solo rama `agora`; NO merge/push a `main`; no cambiar config de GitHub/Vercel; no iniciar sesión, crear cuentas, activar servicios de pago ni poner claves en el código; instalar solo librerías planeadas (TF.js, MobileNet, KNN, Blockly, sql.js, CodeMirror) o igual de conocidas, anotando por qué; no tocar páginas existentes; personajes originales; tras cada nivel `build` + `lint` limpios + commit; push de `agora` al final de cada fase; si algo falla tras varios intentos anotarlo como pendiente y seguir; si se acaba el límite de uso, esperar el reinicio y continuar sin repetir. Bitácora `docs/agora-bitacora.md` siempre al día.

### 4.2 Fase 2 — Arbolito (hecha antes; conocimiento parcialmente solo por resumen ❓)
Portada, aviso de privacidad antes de cámara, oferta de modo sin cámara, prólogo, niveles 1–5, jefe, cierre, bonus Arduino (Web Serial). Archivos en `src/components/agora/arbolito/`, `src/lib/agora/vision/`, `content/arbolito.ts`. Se agregó `LevelFinish`/`CourseMap` (compartidos) y la prop opcional `nextLabel` a `VictoryScreen`. Metas por nivel y estrellas documentadas en la bitácora (Fase 2, decisión 5). Botón «Continuar (1 estrella)» tras 4 min si la meta no se cumple.

### 4.3 Fase 3 — Talos
Portada, mapa (reutiliza `CourseMap` con tema `tl`), prólogo (placa Arduino interactiva con 6 zonas + circuito 5V→resistencia→LED→GND), niveles ojo/latido/señales/tacto/voz/vista, jefe (vigilancia: luz<400 → LED rojo + tono 880 + servo 90; luz → todo apagado, servo 0), cierre (C++ + enlaces a Tinkercad Circuits y Arduino IDE), botón «</> C++», modo «A mano» (botón/deslizador) y línea de tiempo del último intento. Commit: `Ágora: curso El despertar de Talos…` (push → `1f535d9`).

### 4.4 Fase 4 — Expediente 8327
Datos (`generar-caso.mjs`, `niveles.json`, `comparar.mjs`, `verificar-caso.mjs`), luego UI (Portada con corcho, Tablero con sospechosos+notas+lista de pistas, Terminal SQL con CodeMirror, Acusación con texto libre que acepta «Leo Duarte»/«leo duarte»/«Duarte, Leo», bonus, `Bit.tsx` con un SVG propio del Agente Bit). Dante Olvera usa silueta (no hay arte). `eslint.config.mjs` ahora ignora `public/agora/caso/**` (sql.js de terceros). Push → `1de1d7a`.

### 4.5 Fase 5 — Contador anónimo
Solo cuenta cuántas personas terminan cada curso (un número por curso, solo el id del curso, una vez por navegador). Apagado por defecto. Se engancha en `LevelFinish` y usa Upstash REST (`INCR`/`MGET`). Push → `4454fd0`. **No se muestra en pantalla** (decisión pendiente del usuario).

### 4.6 Repaso final
Barrido de pantallas/overflow/enlaces; arreglos: botón «Siguiente nivel» con `white-space: nowrap`; etiqueta accesible del cubo gris en Arbolito (`LiveView.tsx`); sección «Repaso final» en la bitácora. Push → `fcfa55d`.

### 4.7 Ronda de arreglos de Talos (a petición del usuario; `fcfa55d` → `fa3533b`)
Orden de commits:
1. `0332f3b` **Editor:** regla CSS `.tl .injectionDiv svg[display="none"], … g[display="none"] { display:none }` (el preflight de Tailwind ponía `display:block` a todos los svg y dejaba visible la barra de scroll de la caja de bloques); caja siempre abierta en escritorio y categoría solo si `window.innerWidth < 560`; altura `clamp(380px, calc(100dvh - 190px), 1000px)`; «al iniciar Talos» en `x: 8`; botón **Limpiar** (2.º toque para confirmar, un grupo de eventos → deshacer con Ctrl+Z); Esc cierra el modal de C++.
2. `30d6207` **Certificado:** límite de nombre 60; nombre en una línea con fuente que se reduce sola (mín. 26 px, `useLayoutEffect` mutando el estilo del DOM, altura de renglón fija 69 px); fecha = `completedAt` del último nivel requerido del curso; pie «Fecha de emisión · Folio …» con columnas de 310 px y `white-space: nowrap`.
3. `7397ac1` **Victoria (`agora.css`):** `@media (min-width:761px) and (max-height:860px)` compacta tamaños (verificado: a 1280×720 no hay scroll); franja `.agora-victoria__forma--2` a `left 28% / top 30% / height 70%`; texto blanco con contorno oscuro (`text-shadow`).
4. `00d8301` + `745e5bd` **Simulador:** viewBox 300 de ancho, etiquetas de 14 unidades, LEDs con su color aunque estén apagados (opacidad .3) y etiqueta «rojo/amarillo/verde» + pin; `.tl-btn--verde` `#1f7a38`; brazo del servo más corto.
5. `ab8a73e` **Detalles:** piezas del Prólogo revueltas (nunca en orden correcto; `Math.random` en inicializador perezoso de `useState`); portada dice «Continuar» si hay progreso de Talos; el Cierre muestra el C++ del programa con el que se pasó el Jefe (clave `localStorage["agora.talos.programaJefe"]`, **sin cambiar** `AgoraProgress`; si no hay, muestra el de ejemplo y lo dice); «Probando… N %» con barra (usa `Simulator.time`); `window.scrollTo(0,0)` al cambiar de pantalla (solo en `TalosCourse`).
6. `7ffa4f3` **Seguridad:** CSP y cabeceras en `next.config.ts`; `/api/contact` con límites (nombre 100, correo 254, mensaje 5000 → 413), rechaza cuerpos no objeto, quita saltos de línea del nombre; `maxLength` equivalentes en `src/app/[locale]/contacto/page.tsx` (**único cambio a una página preexistente, pedido explícitamente por el usuario**).
7. `fa3533b` `z-index: 100` del botón Limpiar (quedaba bajo el SVG de Blockly y se veía lavado).

### 4.8 Consolidación + certificado con nombre fijo + contador de certificados + panel admin (2026-12-03)
El usuario había trabajado desde varios lugares (esta terminal Windows, la web de Claude Code, un chat aparte) y pidió poner todo en una sola versión. `agora` local estaba exactamente en `fcfa55d` (sin commits propios divergentes, solo atrás); `git pull` (fast-forward) lo puso al día con `origin/agora` (`a964e58`, que ya traía los 9 commits de la ronda de arreglos de Talos de §4.7, incluido `HANDOFF.md`). Con autorización del usuario: `main` se puso al día con un fast-forward merge + push (FASE 1 del encargo).

Luego, 3 commits sobre `agora` (cada uno con `build`/`lint` limpios):
1. **Parte A — nombre fijo:** `src/lib/agora/certificates-storage.ts` (nuevo): localStorage aparte (`agora.certificados`, `{folio, nombre, enviado}` por curso) para no tocar la forma de `AgoraProgress`. `certificado/[curso]/page.tsx`: confirmación en pantalla (no `alert`/`confirm`) antes de la primera descarga; después, el campo de nombre queda de solo lectura con aviso. El candado se invalida solo si el folio guardado ya no coincide con el folio actual del curso (lo normal es que eso pase junto con un reinicio de progreso). `resetProgress` (`progress-context.tsx`) ahora también llama `clearCertificates()`.
2. **Parte B — contador de certificados:** `src/lib/agora/impacto-server.ts` (nuevo) concentra la lógica de servidor que antes vivía solo en la ruta — la comparte con el panel admin. Certificados emitidos se cuentan por folio ÚNICO (`SADD`/`SCARD` en `agora:folios:<curso>`), aparte de los cursos terminados. El `POST` ahora también acepta `{tipo:"certificado", curso, folio}` (valida formato `AG-(TAL|EXP|ARB)-\d{6}` y que el prefijo sea del curso correcto). Se corrigió un bug: si faltaba el encabezado `Origin`, la petición pasaba igual — ahora se exige. Límite de 20 avisos por hora por IP, guardando solo `SHA-256(sal + IP)` en Redis con expiración (nunca la IP). Acepta las credenciales de Redis con los nombres propios (`AGORA_IMPACT_REDIS_URL/TOKEN`) o los que Vercel/Upstash ya ponen solos (`UPSTASH_REDIS_REST_URL/TOKEN`, `KV_REST_API_URL/TOKEN`). `impact.ts` ganó `reportCertificateIssued(courseId, folio)` — se llama una sola vez por folio, justo tras la primera descarga exitosa, y solo manda curso + folio (nunca el nombre).
3. **Parte C — panel privado:** `src/app/[locale]/agora/admin/page.tsx` (nuevo, página dinámica, `noindex`, sin enlaces desde el sitio): tabla de cursos terminados + certificados emitidos por curso, total y hora de consulta; dice claramente si el contador está apagado. `src/proxy.ts` ahora combina el middleware de next-intl con una autenticación básica para cualquier ruta que termine en `/agora/admin` (con o sin prefijo de idioma): usuario/contraseña en `AGORA_ADMIN_USER`/`AGORA_ADMIN_PASSWORD`, comparados con `timingSafeEqual`; sin esas variables, 404 (antes de que next-intl intervenga).

Verificado en local (`npm run start`, sin ninguna variable de entorno puesta): progreso sembrado a mano en `localStorage` (`window.localStorage.setItem("agora.progress", …)`, ya que el panel de pruebas de Ajustes no existe en build de producción) para llegar al certificado; confirmación → descarga → candado persiste tras recargar; `agora.certificados` se borra al reiniciar progreso; sin peticiones de red al contador (apagado) y sin errores de consola; `/es/agora/admin` y `/agora/admin` responden 404.

### Diferencias con el sitio original (respecto a `origin/main`)
`CLAUDE.md`, `eslint.config.mjs`, `package.json`/lock, `src/app/[locale]/layout.tsx` (fuentes/metadata), `Header.tsx` (+1 línea de navegación), `src/content/site-data.ts` (+1), `es.json`/`en.json` (namespaces `agora.*`), `next.config.ts` (CSP), `/api/contact/route.ts` y `contacto/page.tsx` (límites), y `src/proxy.ts` (ahora además de next-intl, autenticación básica solo para rutas `/agora/admin`). ⚠️ `next.config.ts`, `/api/contact`, `contacto/page.tsx` y `src/proxy.ts` afectan al **sitio completo**: la CSP aplica a TODAS las páginas y el proxy corre en TODAS las rutas no estáticas (aunque la autenticación solo bloquea `/agora/admin`).

---

## 5. INTENTOS FALLIDOS Y ERRORES

| # | Problema | Qué ocurrió | Solución / estado |
|---|---|---|---|
| 1 | Re-serializar `es.json`/`en.json` con JSON | alteraba líneas ajenas | `git checkout` y se insertaron las claves por inserción de texto (regex). **No volver a hacer dump/reescritura completa de esos JSON.** |
| 2 | Lint de hooks (Arbolito) | `trainerRef` leído en render; `setState` en efecto; `Math.random` en render; `camera.videoRef` en JSX; `useCam` detectado como hook | `useState<Trainer>`; callback `onPrediction` + `handlerRef`; `makeTray` con estado perezoso; `videoEl` local registrado con `camera.setVideo`; renombrado a `enableCamera`. |
| 3 | Puerto 3100 ocupado | servidor viejo servía build antiguo | `pkill -f next` antes de reiniciar. |
| 4 | Extractor de respaldo de Arbolito pobre | píxeles crudos clasificaban mal | extractor de **silueta** (relleno de huecos, 2 colores de fondo, mayor componente); N=64 + `imageSmoothingQuality="high"`; fondo cálido como degradado; ~97 % verificado con harness node-canvas (`/tmp/claude-0/x/`, efímero ❓). |
| 5 | L4 sin cámara no puede garantizar fallo con estilos nuevos | el respaldo es demasiado robusto | meta = variedad (≥2 etiquetas con ≥8 fotos) + examen ≥70 %; L5: errores ≤ mejor posible + 1. |
| 6 | MobileNet no se pudo descargar en el sandbox | `storage.googleapis.com/tfjs-models` solo tenía v2 1.0 (~14 MB); tfhub/kaggle bloqueados | se usa la URL por defecto de la librería + extractor de respaldo; **MobileNet real sin probar**. |
| 7 | Talos `vista`: «Con luz el LED está apagado» fallaba | `Simulator.run` usaba `inputs[0].light` (150) como luz inicial | luz inicial fija 800 (`simulator.ts`). |
| 8 | `Blockly` `ws.createVariable` | TS2339 | API de Blockly 13: `ws.getVariableMap().createVariable("nota")`. |
| 9 | Marcas gráficas rotas en el editor (sprites cortados) | Blockly cargaba `media` de un host externo bloqueado | copiar `node_modules/blockly/media` a `public/agora/blockly-media/` y `media: "/agora/blockly-media/"`. |
| 10 | Caja de bloques fija tapaba el área en móvil | — | categoría «Bloques» en pantallas angostas; ahora el umbral es `window.innerWidth < 560` (antes `clientWidth` del host). |
| 11 | Playwright: clic interceptado | `<nextjs-portal>` del overlay de dev tapaba botones fijos (`.tl-mapa-link`) | `dispatchEvent('click')` o probar en build de producción. |
| 12 | Gancho de pruebas en producción | `window.__talosLoad` no existe en build de producción | probar niveles con `next dev` (puerto 3101); en producción solo flujos sin gancho. |
| 13 | `sql.js` TS2774 | `window.initSqlJs` siempre definido por los tipos | `w = () => window as unknown as { initSqlJs?: InitSqlJs }`. |
| 14 | Lint sobre `sql-wasm.js` vendor | 2 errores `no-this-alias` + 130 warnings | `globalIgnores("public/agora/caso/**")`. |
| 15 | `verificar-caso.mjs` | filas esperadas mal anotadas (testimonios 4 no 5; gafetes #3 = 5; patrón #2 = 12) | corregidas en `niveles.json`. |
| 16 | `route.ts` con `export const MAX_*` | Next solo admite exports de ruta válidos | constantes **no exportadas**. |
| 17 | Botón «Limpiar» se veía lavado | quedaba bajo el SVG de Blockly | `z-index: 100`. |
| 18 | **`talos-arreglos.bundle`** | el usuario pidió aplicarlo (`git bundle verify` + `git pull` desde `$env:USERPROFILE\Downloads`, rutas de **Windows**). El entorno es un contenedor cloud Linux **sin máquina del usuario conectada** (`list_computer_folders` devolvió vacío; `find / -name talos-arreglos.bundle` sin resultados) | Se rehicieron los cambios a mano (PASO 3 del encargo). ⚠️ **Los commits del bundle del usuario, si existe, tocan los mismos archivos y entrarán en conflicto con `7 commits` de `agora`; no se hizo `git pull` del bundle.** No intentar buscarlo de nuevo en el contenedor sin que el usuario conecte su carpeta. |
| 19 | Seed de prueba con niveles sin `xp` | la victoria mostraba «NaN XP para Agente» | artefacto de la prueba (progreso sembrado a mano sin el campo `xp`), no un bug de la app. |

### Qué no repetir sin nueva justificación
- No reescribir `es.json`/`en.json` con `json.dump`.
- No intentar descargar pesos de MobileNet/TF Hub desde el sandbox (bloqueado).
- No cambiar `AGORA_PROGRESS_VERSION` ni la forma de `AgoraProgress` sin escribir la migración (ver §6).
- No usar el bundler para cargar `sql.js` (se carga como script estático por problemas con `fs` en UMD).
- No reintentar leer `Downloads` del usuario desde el contenedor.
- Los ruidos ya conocidos del build: `Warning: Failed to find font override values for font 'Big Shoulders'` (inocuo) y `Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED` en pruebas (fuentes/hosts externos bloqueados en el sandbox).

---

## 6. DECISIONES Y REQUISITOS

### Definitivas
- Cursos independientes; niveles en orden dentro de cada curso. XP se suma entre cursos pero no desbloquea nada. Sin cuentas ni datos personales; progreso en `localStorage`. La cámara de Arbolito **nunca** sube fotos (solo en memoria). Primero español; textos en archivo de traducciones para agregar inglés luego.
- Todo responsive (`clamp()`, grid/flex); los tamaños 1280×720 de los diseños son solo referencia. **Excepción deliberada:** el certificado es un póster de tamaño fijo con píxeles (igual en pantalla y PDF).
- Los diseños `.dc.html` son referencia de colores/medidas/textos; su sintaxis de plantilla (`{{ }}`, `<sc-if>`, `<sc-for>`) no se copia. Personajes SVG existentes se usan tal cual.
- Herramientas de prueba nunca llegan a producción.
- **Migraciones de progreso:** una vez publicada Ágora, si cambia la forma de `AgoraProgress` hay que **escribir una migración** en `migrations` de `progress-storage.ts`; subir `AGORA_PROGRESS_VERSION` solo cuando la migración exista. Por eso el programa del Jefe se guardó en una clave aparte (`agora.talos.programaJefe`). Antes de publicar, descartar el progreso incompatible era aceptable (ya no si se publica).
- Bonus (Arbolito y Expediente) no cuenta para el certificado.
- Estrellas por pistas: 0→3★, 1→2★, 2+→1★; cada pista −10 XP. Talos: mín(estrellas por bloques, por pistas). Acusación: también cuentan intentos fallidos. Jefe de Arbolito: 90 s; ≥40 s restantes 3★, ≥20 s 2★.
- Contador de impacto: apagado por defecto; solo cuenta finalizaciones por curso; sin IP, nombre, progreso, etc.

### Provisionales (el usuario puede cambiarlas)
- Sentencia exacta de dificultad/umbrales de bloques de Talos (L1 ≤1/≤2; L2 ≤5/≤7; L3 ≤10/≤14; L4 ≤7/≤9; L5 ≤16/≤22; L6 ≤8/≤11; Jefe ≤14/≤18 — nota: los valores en `levels.ts` son los vigentes).
- Meta de Talos «vista»: umbral ≈400; «tacto»/«vista» con ventanas de tiempo fijas.
- El contador no se muestra en pantalla (decisión del usuario).
- Dante Olvera sin ilustración (silueta).
- Textos de Talos/Expediente solo en español.

### Alternativas descartadas (y por qué)
- Python/Faker → no está instalado; se usó Node con semilla fija.
- `eval` para ejecutar bloques → inseguro; se usó intérprete propio sobre el JSON.
- Usar nombres en `accesos` (como en el diseño) → quitaba sentido al JOIN.
- Ágora con su propio root layout anidado → imposible (`<html>` dentro de `<html>`); se usa `HideOnAgora`.
- Cargar sql.js/Blockly/TF.js globalmente → se cargan solo dentro de cada curso.

### Restricciones a respetar
Las de §1 (CLAUDE.md y encargo). Además: commits terminan con
`Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` y `Claude-Session: https://claude.ai/code/session_01AdFMWKQ6GC42YnmpfZVTo1`; **no crear PR salvo que el usuario lo pida**; no poner identificadores de modelo en commits/archivos; el correo del usuario es privado (no ponerlo en servicios externos); usar `gh api` (REST) para GitHub, no `gh pr`/GraphQL.

---

## 7. PENDIENTES (priorizados)

### Crítico
1. Los arreglos de Talos de §4.7 ya están en `main` (push autorizado por el usuario, FASE 1 de la consolidación de 2026-12-03) — ✅ resuelto, ya no es pendiente.
2. ~~`talos-arreglos.bundle`~~ — resuelto: el usuario confirmó que esos arreglos ya estaban aplicados en `origin/agora` por otra vía (ver §5.18); no había commits divergentes que mezclar.
3. **Certificado con nombre fijo + contador de certificados + panel admin (§4.8) están en `agora`, sin mergear a `main`** — el usuario decide cuándo. Antes de encender el contador en Vercel, crear `AGORA_IMPACT_SALT` además de las variables de Redis ya conocidas (ver §3 y §7.8); antes de usar el panel, crear `AGORA_ADMIN_USER`/`AGORA_ADMIN_PASSWORD`.

### Alta
3. Probar lo que quedó sin verificar tras la ronda de arreglos (lista en §2): certificado con nombre de 60 caracteres y su PDF descargado (`html2canvas`/pdf en `certificate-pdf.ts`; ⚠️ el nuevo `useLayoutEffect` cambia el estilo por DOM, comprobar que el PDF lo refleja), fecha del certificado, «Probando… %», «Continuar», C++ propio del Jefe, Limpiar+Ctrl+Z.
4. Repetir el barrido de overflow/enlaces (script `t12.js` ya no existe de forma persistente ❓; reescribir) a 1280×720 y 390×844 tras los cambios.
5. Probar en dispositivos reales: cámara + MobileNet reales (Arbolito), permiso de cámara denegado, arrastre de bloques con el dedo (Talos), audio del buzzer.
6. Probar Arduino real por Web Serial (bonus Arbolito) y el código C++ de Talos (p. ej. pegarlo en Tinkercad Circuits).
7. Revisión de textos y dificultad de Talos/Expediente por el usuario.

### Media
8. Encender el contador de impacto (requiere acción del usuario): crear base Upstash Redis (plan gratis) o Vercel KV/Upstash (sus variables `UPSTASH_REDIS_REST_URL/TOKEN` o `KV_REST_API_URL/TOKEN` ya sirven tal cual, sin renombrar); en Vercel → Environment Variables (Production): `AGORA_IMPACT_ENABLED=true`, `AGORA_IMPACT_SALT` (cualquier cadena larga al azar — nunca reutilizar una clave de otra cosa), `NEXT_PUBLIC_AGORA_IMPACT=true` (esta se hornea al construir → nuevo deploy), más las credenciales de Redis. Ver los números completos (cursos terminados + certificados) en `/agora/admin` (requiere `AGORA_ADMIN_USER`/`AGORA_ADMIN_PASSWORD`); `/api/agora/impacto` (público) solo expone cursos terminados. Avisar en el aviso de privacidad del sitio. Decidir si se muestra en pantalla.
9. Traducir al inglés los textos de Talos y Expediente (`src/lib/agora/content/*.ts`, `niveles.json`).
10. Aplicar `scrollTo(0,0)` al cambiar de pantalla también en Expediente y Arbolito (solo Talos lo tiene).
11. Dibujo para Dante Olvera; mejorar el SVG del Agente Bit.

### Futuras
12. Posible endurecimiento de CSP (quitar `'unsafe-inline'` con nonces).
13. Limitar abuso del contador (hoy solo comprueba Origin y curso válido).
14. Actualizar `docs/agora-bitacora.md` con una sección «Ronda de arreglos de Talos» (⚠️ **no se agregó** todavía; ver §8).

---

## 8. PLAN PARA CONTINUAR

**Punto exacto (2026-12-03):** `agora` está en `fcc0532` (3 commits sobre `a964e58`: certificado con nombre fijo, contador de certificados, panel admin — ver §4.8), empujado a `origin/agora`. `main` está en `a964e58` (los arreglos de Talos de §4.7 ya están ahí). **No hay trabajo a medio hacer en el código** — build y lint limpios en cada commit. El merge de estos 3 commits a `main` está pendiente de que el usuario lo pida.

**Siguiente paso:** esperar el «sí» del usuario para el merge de `agora` → `main` (o sus correcciones, si pidió cambios); decirle las variables de entorno exactas para Vercel (§3 y §7.8) una vez confirmado.

**Revisar antes de continuar**
```bash
# Windows: cd "C:\Users\andim_l27m\Desktop\spartans-8327-web" (o la ruta cloud si aplica)
git branch --show-current          # debe ser agora
git status --short                 # limpio
git rev-parse --short HEAD         # fcc0532 (o más nuevo si el usuario avanzó)
git fetch origin agora && git log --oneline origin/agora -3
npm run lint && npm run build
```

**Verificación de cada avance**
- Talos: `next dev -p 3101`, Playwright (`NODE_PATH=$(npm root -g) node script.js`; Chromium preinstalado) y `window.__talosLoad(json)` para cargar soluciones; revisar `[data-led]`, `[data-testid=probar|exito|continuar|misiones|contador]`.
- Expediente: `node scripts/agora/verificar-caso.mjs`; en UI `[data-testid=ejecutar|bien|mal|siguiente|pista-desbloqueada|continuar|acusar|acierto]` y `window.__casoSetSql(sql)` en dev.
- Seguridad: `curl -sI localhost:3000/es/agora/talos` (cabeceras); consola de Playwright filtrando `Content Security|CSP|Refused`.
- Progreso de prueba: sembrar `localStorage['agora.progress']` = `{version:1, courses:{talos:{unlockedIndex,levels:{…}}, caso:{…}, arbolito:{…}}, badges:{…}}` (los niveles necesitan `stars, xp, hintsUsed, completedAt` para no ver `NaN`).
- Scripts de prueba usados (`/tmp/claude-0/x/t1–t14.js`, harness, nodeenv) **son efímeros** y pueden no existir ❓; reescribirlos si hacen falta.

---

## 9. INFORMACIÓN CRÍTICA PARA LA SIGUIENTE CONVERSACIÓN

- **Entorno:** puede ser un contenedor cloud Linux O la terminal Windows/PowerShell del usuario directamente (`C:\Users\andim_l27m\Desktop\spartans-8327-web`) — confirma con `pwd`/`Get-Location` al empezar, no asumas. En Windows, `npm run start` puede toparse con el puerto 3000 ocupado por un servidor viejo (`next dev`/`next start` de una sesión anterior sin cerrar): identifícalo con `Get-NetTCPConnection -LocalPort 3000` + `Get-CimInstance Win32_Process` antes de matarlo. Sin máquina conectada (sesión cloud), si necesitas archivos del usuario, usa `list_computer_folders` → `request_computer_folder` o pídele que los suba al repo.
- **Subidas:** solo `git push origin agora`. Nunca `main`. Si un push es rechazado, `git fetch origin agora && git merge --no-edit FETCH_HEAD`, no forzar.
- **Memoria (de la sesión):** el usuario prefiere que los trabajos escritos abran con un gancho narrativo (como el de este documento), sin perder veracidad.
- **Aviso de la sesión sobre límites de uso:** durante la noche se agotó el límite de uso una vez; el usuario pidió seguir donde se quedó sin repetir trabajo.
- **Gotchas de Next 16 / React 19:** lint estricto (ver §3). `Math.random` solo en inicializador perezoso de `useState`. Los `route.ts` de Next solo exportan manejadores y config válida.
- **CSS:** el preflight de Tailwind pone `display:block` a `svg`/`img` → cuidado con librerías que usan `display="none"` (Blockly) o sprites; `.tl .injectionDiv svg[display="none"]` ya lo corrige.
- **Datos del caso:** si regeneras `evento.db`, la semilla es fija; cambiar listas o el orden de llamadas a `rnd()` **cambia los datos** y rompe `niveles.json` (`filas`, texto de pistas). Siempre correr `verificar-caso.mjs`.
- **`niveles.json` `requiere` ↔ etiquetas:** `etiquetaRequisito()` convierte las regex a texto legible; mantener regex sencillas.
- **El certificado** (`CertificateArt.tsx`) usa posiciones en píxeles a propósito; `NAME_MAX_LENGTH = 60` en `certificado/[curso]/page.tsx`; el encogimiento de la letra asume ancho disponible de 640 px.
- **Archivos de documentación preexistentes** del equipo (no de Ágora): `docs/historia-verificacion-pendiente.md`, `docs/informacion-pendiente-del-equipo.md`, `docs/matriz-de-contenido.md` ❓ (no se revisaron durante esta sesión).
- **Dudas abiertas para el usuario:** ¿mostrar el contador en pantalla? ¿publicar ya a producción (merge a `main`)? ¿traducir al inglés? ¿qué hacer con su bundle de Talos?

---

## 10. INSTRUCCIONES PARA EL SIGUIENTE CLAUDE

1. **Lee este HANDOFF.md completo** antes de escribir código; después lee `CLAUDE.md`, `AGENTS.md` y `docs/agora-bitacora.md`.
2. **No repitas** lo que aquí falló o está descartado (§5) sin una justificación técnica nueva; si vas a intentarlo, di por qué.
3. **Respeta** las decisiones y restricciones de §1 y §6, sobre todo: solo rama `agora`, nada a `main`, sin claves en el código, personajes originales, migraciones de progreso antes de cambiar `AgoraProgress`, herramientas de prueba fuera de producción.
4. **Verifica el estado real** antes de modificar nada (comandos de §8): rama, `git status`, HEAD, `lint` y `build`. El código manda sobre este documento.
5. **No asumas que algo está terminado** porque aquí se dice «implementado»: lo marcado ⚠️ (§2) no fue probado; lo de «hardware real» nunca se probó.
6. **Continúa desde el último punto** (§8): `agora` en `fcc0532` (certificado con nombre fijo + contador de certificados + panel admin, §4.8), subido a `origin/agora`, a la espera de que el usuario pida el merge a `main`. Atiende primero §7 Crítico/Alta.
7. **Mantén la continuidad:** tras cada fase o cambio relevante actualiza `docs/agora-bitacora.md` (incluye la sección faltante de la ronda de arreglos) y, si procede, este `HANDOFF.md`; haz commits pequeños con mensaje claro y los trailers de §6; informa de qué se verificó y qué no, sin exagerar.
8. Si algo de este documento contradice la realidad del repositorio, **dilo al usuario** y corrige el documento.

*Este archivo se generó solo con lectura del repositorio y del historial de la sesión; no contiene credenciales. Estado documentado (2026-12-03): rama `agora`, HEAD `fcc0532`; `main` en `a964e58`.*
