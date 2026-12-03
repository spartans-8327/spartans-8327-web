import type { ReactNode } from "react";

// Agente Bit: robot policía ayudante (dibujo propio y original).
export function BitIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Agente Bit" className="cs-bit__icono">
      <path d="M12 24 Q32 2 52 24 Z" fill="#3b2a9a" stroke="#1a0c2e" strokeWidth="3" strokeLinejoin="round" />
      <rect x="10" y="22" width="44" height="6" rx="2" fill="#ffd23f" stroke="#1a0c2e" strokeWidth="3" />
      <rect x="12" y="28" width="40" height="28" rx="8" fill="#c9d3ea" stroke="#1a0c2e" strokeWidth="3" />
      <circle cx="24" cy="40" r="5" fill="#33e1ff" stroke="#1a0c2e" strokeWidth="2.5" />
      <circle cx="40" cy="40" r="5" fill="#33e1ff" stroke="#1a0c2e" strokeWidth="2.5" />
      <path d="M24 50 H40" stroke="#1a0c2e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="14" r="3" fill="#ffd23f" stroke="#1a0c2e" strokeWidth="2" />
    </svg>
  );
}

export function BitBubble({ children }: { children: ReactNode }) {
  return (
    <div className="cs-bit">
      <BitIcon />
      <div className="cs-bit__texto">
        <strong>AGENTE BIT</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
