"use client";

import { usePathname } from "@/i18n/navigation";

// Ágora es una experiencia de pantalla completa, sin el menú ni el pie del
// sitio. `usePathname` viene de @/i18n/navigation (next-intl), que ya quita
// el prefijo de idioma (/es, /en) — por eso "/agora" detecta la sección sin
// importar el idioma de la URL.
export default function HideOnAgora({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/agora" || pathname.startsWith("/agora/")) return null;
  return <>{children}</>;
}
