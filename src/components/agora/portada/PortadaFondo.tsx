// Escena decorativa de la portada de Ágora (diseño "Main" del kit): cielo,
// sol, nubes, mar, colinas, un pequeño templo griego y un kiosco.
// `preserveAspectRatio="xMidYMax slice"` hace que la escena llene cualquier
// tamaño de pantalla como un fondo de "cover", igual en celular que en
// escritorio, sin deformarse.
export default function PortadaFondo() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMax slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <circle cx="1100" cy="120" r="105" fill="#fff3b8" opacity=".55" />
      <circle cx="1100" cy="120" r="70" fill="#ffd84d" stroke="#e8a21c" strokeWidth="5" />
      <g fill="#fff" stroke="#bfe6f7" strokeWidth="3">
        <ellipse cx="150" cy="300" rx="70" ry="26" />
        <ellipse cx="205" cy="282" rx="48" ry="30" />
        <ellipse cx="960" cy="250" rx="80" ry="24" />
        <ellipse cx="1010" cy="232" rx="46" ry="28" />
        <ellipse cx="420" cy="60" rx="60" ry="20" />
      </g>
      <rect x="0" y="440" width="1280" height="280" fill="#1f86d1" />
      <rect x="0" y="440" width="1280" height="16" fill="#62c5f4" />
      <g stroke="#8fd9ff" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M120 500 q20 -10 40 0" />
        <path d="M560 480 q20 -10 40 0" />
        <path d="M880 520 q20 -10 40 0" />
        <path d="M300 540 q20 -10 40 0" />
      </g>
      <path
        d="M700 452 Q860 290 1030 318 Q1170 338 1280 292 L1280 452 Z"
        fill="#86c95a"
        stroke="#2f5d2a"
        strokeWidth="5"
      />
      <g fill="#fbf1dc" stroke="#4a1a0c" strokeWidth="4">
        <rect x="890" y="302" width="210" height="18" />
        <rect x="902" y="242" width="16" height="60" />
        <rect x="938" y="242" width="16" height="60" />
        <rect x="974" y="242" width="16" height="60" />
        <rect x="1010" y="242" width="16" height="60" />
        <rect x="1046" y="242" width="16" height="60" />
        <rect x="1074" y="242" width="16" height="60" />
        <rect x="888" y="226" width="214" height="16" />
        <polygon points="888,226 995,184 1102,226" />
      </g>
      <path
        d="M0 470 Q170 350 380 398 Q500 424 590 470 Z"
        fill="#9bd463"
        stroke="#2f5d2a"
        strokeWidth="5"
      />
      <g stroke="#2f5d2a" strokeWidth="4">
        <ellipse cx="70" cy="560" rx="34" ry="96" fill="#3f8f3a" />
        <ellipse cx="1210" cy="548" rx="38" ry="110" fill="#3f8f3a" />
        <ellipse cx="1150" cy="580" rx="26" ry="70" fill="#4ea845" />
      </g>
      <path
        d="M0 602 Q200 572 400 592 Q640 614 880 588 Q1080 568 1280 598 L1280 720 L0 720 Z"
        fill="#6fb54a"
        stroke="#2f5d2a"
        strokeWidth="6"
      />
      <path
        d="M0 636 Q200 610 400 628 Q640 648 880 624 Q1080 606 1280 634 L1280 720 L0 720 Z"
        fill="#d39556"
        stroke="#6b3a1a"
        strokeWidth="5"
      />
      <g stroke="#a8652e" strokeWidth="4" strokeLinecap="round">
        <path d="M90 660 v40" />
        <path d="M240 650 v54" />
        <path d="M380 656 v30" />
        <path d="M520 664 v44" />
        <path d="M700 660 v36" />
        <path d="M860 650 v50" />
        <path d="M1010 640 v58" />
        <path d="M1160 656 v40" />
      </g>
      <g fill="#fbf1dc" stroke="#4a1a0c" strokeWidth="4">
        <rect x="212" y="548" width="40" height="64" />
        <rect x="204" y="606" width="56" height="12" />
        <polygon points="212,548 222,532 236,546 244,528 252,548" />
      </g>
    </svg>
  );
}
