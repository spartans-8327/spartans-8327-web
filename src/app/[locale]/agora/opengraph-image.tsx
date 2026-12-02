import { ImageResponse } from "next/og";

export const alt = "Ágora Spartans — cursos STEM gratuitos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Carga el peso de Lilita One que usamos en los títulos de Ágora, directo de
// Google Fonts, solo para esta imagen generada. Si no hay red al construir
// el sitio, seguimos sin tipografía personalizada en vez de romper el build.
async function loadLilitaOne(text: string) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Lilita+One&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl)).text();
  const match = css.match(/src: url\(([^)]+)\) format\('(opentype|truetype)'\)/);
  if (!match) throw new Error("No se encontró el recurso de la tipografía");
  const fontResponse = await fetch(match[1]);
  if (!fontResponse.ok) throw new Error("No se pudo descargar la tipografía");
  return fontResponse.arrayBuffer();
}

export default async function Image() {
  const title = "ÁGORA SPARTANS";
  const subtitle = "3 cursos STEM gratuitos · 1 hora cada uno · CBTIS 203";

  // Satori (el motor de ImageResponse) puede "tomar prestada" una tipografía
  // cargada para glifos que coincidan en otro elemento, aunque ese elemento
  // pida otra font-family — por eso subseteamos y aplicamos Lilita One a
  // todo el texto de la imagen, en vez de mezclarla solo en el título.
  let lilitaOne: ArrayBuffer | null = null;
  try {
    lilitaOne = await loadLilitaOne(title + subtitle);
  } catch {
    lilitaOne = null;
  }
  const fontFamily = lilitaOne ? "Lilita One" : "sans-serif";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          background: "linear-gradient(180deg,#3aa6e6 0%,#8fd6f6 52%,#d6f1fb 100%)",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 108,
            color: "#e23b26",
            WebkitTextStroke: "10px #4a1a0c",
            letterSpacing: 2,
            lineHeight: 0.95,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily,
            fontSize: 32,
            color: "#fff",
            background: "#4a1a0c",
            padding: "12px 32px",
            borderRadius: 999,
            letterSpacing: 1,
          }}
        >
          {subtitle}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: lilitaOne
        ? [{ name: "Lilita One", data: lilitaOne, style: "normal", weight: 400 }]
        : undefined,
    }
  );
}
