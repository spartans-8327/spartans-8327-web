// Escena del tablero de corcho de Expediente 8327 (fotos, hilos rojos y lupa
// neón), del diseño Cursos.dc.html — Expediente 8327 no tiene todavía un
// personaje terminado como Talos o Lucero, así que su tarjeta usa esta
// escena en vez de un ícono genérico.
export default function CasoTableroArte() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 370 140"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <rect x="70" y="18" width="230" height="110" rx="6" fill="#b07a45" stroke="#1a0c2e" strokeWidth="4" />
      <g stroke="#1a0c2e" strokeWidth="3">
        <rect x="92" y="32" width="46" height="54" fill="#f2e6d0" />
        <rect x="166" y="60" width="46" height="54" fill="#f2e6d0" />
        <rect x="240" y="30" width="46" height="54" fill="#f2e6d0" />
      </g>
      <circle cx="115" cy="54" r="11" fill="#6b4b8a" />
      <circle cx="189" cy="82" r="11" fill="#d14b6b" />
      <text x="263" y="66" fontFamily="'Lilita One', sans-serif" fontSize="28" fill="#1a0c2e" textAnchor="middle">
        ?
      </text>
      <path d="M115 36 L189 64 L263 34" stroke="#ff2d55" strokeWidth="3" fill="none" />
      <circle cx="115" cy="36" r="4" fill="#ffd23f" />
      <circle cx="189" cy="64" r="4" fill="#ffd23f" />
      <circle cx="263" cy="34" r="4" fill="#ffd23f" />
      <circle cx="300" cy="104" r="22" fill="none" stroke="#33e1ff" strokeWidth="6" />
      <path d="M316 120 l20 18" stroke="#33e1ff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}
