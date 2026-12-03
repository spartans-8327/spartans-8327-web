# Bitácora de Ágora (trabajo nocturno)

> Lo leo primero mañana. Se va actualizando al terminar cada fase.
> Rama de trabajo: `agora` (no se tocó `main`, ni GitHub, ni Vercel).

## Estado general

| Fase | Estado |
|---|---|
| 2 · El arbolito que aprendió a ver | ✅ Terminada (`available: true`) — falta que tú pruebes la cámara real y MobileNet real (ver «Cómo probar») |
| 3 · El despertar de Talos | ⏳ pendiente |
| 4 · Expediente 8327 | ⏳ pendiente |
| 5 · Contador de impacto (apagado) | ⏳ pendiente |
| Repaso final | ⏳ pendiente |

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
