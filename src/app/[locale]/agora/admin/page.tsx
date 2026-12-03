import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { CURSOS, getImpactoStats, type Curso } from "@/lib/agora/impacto-server";

// Panel privado: protegido en src/proxy.ts (autenticación básica con
// AGORA_ADMIN_USER / AGORA_ADMIN_PASSWORD — sin esas variables, la ruta ya
// responde 404 antes de llegar aquí). Nunca enlazado desde el sitio ni el
// menú de Ágora; noindex y dinámica (datos frescos en cada visita).

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel de Ágora",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { colorScheme: "dark" };

const NOMBRE_CURSO: Record<Curso, string> = {
  talos: "El despertar de Talos",
  caso: "Expediente 8327",
  arbolito: "El arbolito que aprendió a ver",
};

const page: CSSProperties = {
  minHeight: "100vh",
  background: "#111318",
  color: "#e8e8e8",
  fontFamily: "system-ui, sans-serif",
  padding: "32px 24px",
};
const cell: CSSProperties = { border: "1px solid #3a3d45", padding: "8px 16px", textAlign: "left" };

export default async function AgoraAdminPage() {
  const stats = await getImpactoStats();
  const horaConsulta = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "America/Mexico_City",
  }).format(new Date());

  if (!stats.enabled) {
    return (
      <main style={page}>
        <h1>Panel de Ágora</h1>
        <p>
          El contador de impacto está <strong>apagado</strong> (faltan las variables de entorno de Redis/activación).
        </p>
        <p style={{ opacity: 0.7 }}>Consulta: {horaConsulta}</p>
      </main>
    );
  }

  const totalCompletados = CURSOS.reduce((sum, c) => sum + stats.completados[c], 0);
  const totalCertificados = CURSOS.reduce((sum, c) => sum + stats.certificados[c], 0);

  return (
    <main style={page}>
      <h1>Panel de Ágora</h1>
      <p style={{ opacity: 0.7 }}>Consulta: {horaConsulta}</p>
      <table style={{ borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={cell}>Curso</th>
            <th style={cell}>Terminaron el curso</th>
            <th style={cell}>Certificados emitidos</th>
          </tr>
        </thead>
        <tbody>
          {CURSOS.map((c) => (
            <tr key={c}>
              <td style={cell}>{NOMBRE_CURSO[c]}</td>
              <td style={cell}>{stats.completados[c]}</td>
              <td style={cell}>{stats.certificados[c]}</td>
            </tr>
          ))}
          <tr>
            <td style={cell}>
              <strong>Total</strong>
            </td>
            <td style={cell}>
              <strong>{totalCompletados}</strong>
            </td>
            <td style={cell}>
              <strong>{totalCertificados}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    </main>
  );
}
