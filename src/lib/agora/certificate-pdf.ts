import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";

/**
 * Convierte el nodo del certificado a JPEG y arma un PDF horizontal con ese
 * mismo tamaño (sin márgenes de página estándar — el "papel" es la propia
 * imagen). `width`/`height` fuerzan la captura a la resolución de diseño
 * aunque en pantalla el certificado esté escalado hacia abajo (celular) —
 * así el PDF sale igual sin importar desde qué tamaño de pantalla se pida.
 *
 * JPEG (no PNG) a propósito: el certificado no tiene transparencia que
 * perder, y PNG sin comprimir a esta resolución (pixelRatio 2) pesaba más de
 * 9 MB — JPEG en calidad alta se ve igual de nítido y pesa una fracción.
 */
export async function downloadCertificatePdf(node: HTMLElement, width: number, height: number, filename: string) {
  const dataUrl = await toJpeg(node, {
    width,
    height,
    pixelRatio: 2,
    quality: 0.92,
    style: { transform: "none", transformOrigin: "top left" },
  });

  const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [width, height] });
  pdf.addImage(dataUrl, "JPEG", 0, 0, width, height);
  pdf.save(filename);
}
