# Reglas del proyecto para Claude

Esto complementa a `AGENTS.md` (que describe las reglas de esta versión de
Next.js). Léelo primero.

## Ágora Spartans (`/agora`)

Ágora es la sección de cursos STEM gratuitos y gamificados, documentada en
`docs/agora-kit/` (`LEEME.md` = decisiones y paleta, `cursos.md` = fuente de
verdad del contenido de los 3 cursos). Se construye en la rama `agora`, en
fases chicas — ver el historial de commits de esa rama para el estado actual.

### Cómo trabajar en Ágora

- Trabaja en la rama `agora`. No toques las páginas existentes del sitio ni
  `Header.tsx`/`Footer.tsx` más allá de agregar la entrada de navegación.
- Pasos chicos: después de cada uno, verifica con `npm run dev`, confirma que
  `npm run build` y `npm run lint` pasen, y haz commit con mensaje claro.
- Sube la rama a GitHub cuando una FASE completa esté lista (no cada paso
  chico), para que Vercel genere una vista previa.
- Nunca hagas merge de `agora` a `main` sin que el usuario lo pida
  explícitamente.
- Nunca subas `.env.local` ni pongas claves en el código.

### Progreso guardado (localStorage) — ¡IMPORTANTE!

El progreso vive en `localStorage`, versionado
(`src/lib/agora/progress-storage.ts`, `AGORA_PROGRESS_VERSION`).

**Una vez que Ágora esté publicada:** si cambias la forma de `AgoraProgress`,
**escribe una migración** en el objeto `migrations` de `progress-storage.ts`
(convierte la versión vieja a la nueva) en vez de dejar que el progreso
incompatible se descarte. Antes de publicar, descartar y empezar de cero
cuando cambia la versión es aceptable (nadie ha jugado todavía); después de
publicar, NO — eso le borraría las estrellas, la XP y las insignias a quien
ya jugó. Sube `AGORA_PROGRESS_VERSION` solo cuando la migración ya exista.

### Arquitectura ya decidida

- No hay `app/layout.tsx` en la raíz: `src/app/[locale]/layout.tsx` ES el
  root layout (dinámico, por el segmento `[locale]`). Por eso Ágora no puede
  tener su propio root layout anidado (sería un `<html>` dentro de otro). En
  vez de eso, `src/components/agora/HideOnAgora.tsx` oculta `<Header/>` y
  `<Footer/>` cuando la ruta empieza con `/agora`, usando el `usePathname` de
  `@/i18n/navigation` (que ya quita el prefijo de idioma) para que funcione
  igual en `/es/agora` y `/en/agora`.
- Las 10 tipografías de Ágora se cargan con `next/font/google` SOLO en
  `src/app/[locale]/agora/layout.tsx` (layout anidado, no root) — así el
  resto del sitio nunca las descarga. Los estilos propios de Ágora viven en
  `src/app/[locale]/agora/agora.css`, importado solo ahí.
- Cada pantalla de Ágora sin el menú del sitio necesita su propio enlace
  visible para volver (`BackToSiteLink`) o la barra de navegación de Ágora
  (`AgoraNavBar`).
- `metadataBase` (en `[locale]/layout.tsx`): en producción
  (`VERCEL_ENV=production`) usa `VERCEL_PROJECT_PRODUCTION_URL` (el dominio
  público del proyecto); `VERCEL_URL` es la URL única de cada deployment y
  solo se usa como respaldo (vistas previas), nunca en producción — si no,
  la imagen al compartir en WhatsApp/Instagram puede no cargar.
- Herramientas de prueba (como el panel de "completar curso" en Ajustes) se
  ocultan con `if (process.env.NODE_ENV === "production") return null;` al
  inicio del componente — el empaquetador elimina ese código en producción.
  Nunca deben llegar a la página publicada.
- Los diseños en `docs/agora-kit/disenos/*.dc.html` son referencia de
  colores, medidas y textos — su sintaxis de plantilla (`{{ }}`, `<sc-if>`,
  `<sc-for>`) no se copia. Los tamaños fijos (1280×720) tampoco: todo en
  Ágora se construye responsive (`clamp()`, grid/flex que se acomoda, nunca
  posiciones absolutas en píxeles fijos) porque mucha gente entra desde el
  celular.
- Los personajes ya existen como SVG en `public/agora/personajes/` (copiados
  de `docs/agora-kit/personajes/`) — úsalos tal cual, no redibujar escenas
  completas del mockup cuando ya hay un asset real para eso.
- Los 3 cursos son independientes (cualquier orden); dentro de cada curso,
  los niveles sí se desbloquean en orden. Un curso que todavía no está
  construido se marca con `available: false` en
  `src/lib/agora/catalog.ts` — la pantalla "Elegir curso" usa esa bandera
  para mostrar "Próximamente" en vez del botón de jugar.
