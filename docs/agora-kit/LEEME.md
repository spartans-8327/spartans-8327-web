# Ágora Spartans · Kit de diseño para construir los cursos

Ágora Spartans es la sección de cursos STEM gratuitos y gamificados del equipo FTC Spartans #8327 (CBTIS 203, Metepec). Este kit tiene todo lo que se diseñó antes de programar.

## Qué hay aquí

| Carpeta / archivo | Qué es |
|---|---|
| `cursos.md` | Niveles, minutos, mecánicas y herramientas de los 3 cursos. Es la fuente de verdad del contenido. |
| `disenos/` | Las 11 pantallas diseñadas, en HTML de referencia. Usan una sintaxis de plantilla (`{{ }}`, `<sc-if>`, `<sc-for>`) que **no** hay que copiar: sirven para ver colores, tamaños, textos y acomodo. |
| `capturas/` | Capturas de cada pantalla (agrégalas tú desde el canvas, con el mismo nombre que el diseño). |
| `personajes/` | Personajes en SVG listos para usar, y una vista previa en PNG. |
| `logos/` | Logos del CBTIS 203, DGETI, casco y escudo de Spartans en versión "máscara" (blancos con transparencia) para teñirlos con CSS `mask-image` + `background-color`. Agrega aquí también los originales a color. |

## Pantallas (disenos/)

| Archivo | Pantalla | Estilo |
|---|---|---|
| `Main.dc.html` | Inicio de Ágora | Videojuego de aventura: isla griega, título 3D gordito, botones redondos |
| `Cursos.dc.html` | Elegir curso | Tipo juego de celular: barra de XP, estrellas, tarjetas de curso, insignias, menú abajo |
| `Victoria.dc.html` | Nivel superado | Rojo, negro y blanco con cortes diagonales |
| `Certificado.dc.html` | Certificado por curso | Pergamino con grecas del color del curso, logos teñidos, laureles y sello de cera |
| `TalosMapa.dc.html` | Mapa de niveles de Talos | Camino sobre la isla de Creta; Talos se va armando |
| `TalosNivel.dc.html` | Nivel jugable de Talos | Bloques a la izquierda, simulador holograma cian a la derecha, forja de fondo |
| `CasoPortada.dc.html` | Portada del Expediente | Cómic noir con neón y cinta de "caso abierto" |
| `CasoTablero.dc.html` | Tablero de pistas | Fotos de sospechosos con hilos rojos |
| `CasoTerminal.dc.html` | Terminal SQL | Escritorio de computadora retro con Agente Bit |
| `ArbolitoPortada.dc.html` | Portada del arbolito | Plaza mexicana de noche, papel picado, kiosco |
| `ArbolitoNivel.dc.html` | Nivel con cámara | Barras laterales con reloj de arena, cartas de señales, árbol que se enciende |

## Colores

| Uso | Color |
|---|---|
| Talos (principal) | `#a8432a` · fondo oscuro `#2b1610` · bronce `#d0843a` |
| Expediente (principal) | `#6a2c8c` · fondo `#1d1240` · neón rosa `#ff2d78` · neón cian `#33e1ff` |
| Arbolito (principal) | `#1f6b45` · fondo `#0b1430` · dorado `#ffd23f` |
| Menú común | azul `#2b51a0` · contorno `#0a1533` · amarillo `#ffd23f` · verde botón `#3cc65a` |
| Certificado | pergamino `#fffaf0`→`#ead6ad` · tinta `#3b2a1e` · dorado `#b8893a` · por curso: Talos `#a8432a`, Expediente `#6a2c8c`, Arbolito `#1f6b45` |
| Rojo espartano | `#d7141a` / `#e23b26` |

## Tipografías (Google Fonts, con next/font)

- **Lilita One:** títulos y botones gorditos.
- **Nunito** (700–900): texto general.
- **Cinzel:** certificado. **Great Vibes:** nombre en el certificado.
- **Anton:** pantalla de victoria.
- **Bangers, Bungee, Special Elite, VT323:** Expediente.
- **Share Tech Mono:** simulador de Talos.

## Personajes (todos originales)

- **Talos:** robot de bronce con penacho espartano rojo, visor oscuro con ojos grandes y un corazón-engrane. Versiones: completo, en progreso (brazos y piernas sin activar) y dormido (gris, jefe final).
- **Lucero:** robot hecho de una esfera navideña roja, con tapa dorada que es su cámara y una estrella arriba.
- **Hefesto:** herrero con barba enorme y cinta roja (mentor de Talos).
- **Sospechosos:** Iván Robles, Sofía Mena, Leo Duarte, Karla Ibarra.
- **Agente Bit:** robot policía ayudante del Expediente (aún con estilo sencillo; se puede mejorar).

No agregar personajes de películas, series o marcas: todo debe seguir siendo original.

## Decisiones ya tomadas

- Los 3 cursos son independientes y se toman en cualquier orden.
- Cada curso da su propio certificado (cambian color, nombre del curso, frase del logro, ícono, insignia y folio).
- La XP se suma entre los cursos pero no desbloquea nada.
- Sin cuentas ni datos personales; progreso en localStorage.
- La cámara del arbolito nunca sube fotos.
- Primero en español; textos en un archivo de traducciones para agregar inglés después.
