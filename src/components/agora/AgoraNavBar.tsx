"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

type NavItem = {
  href: "/agora" | "/agora/certificado" | "/agora/cursos" | "/agora/progreso" | "/agora/ajustes";
  labelKey: "inicio" | "certificados" | "cursos" | "progreso" | "ajustes";
  icon: React.ReactNode;
};

const ITEMS: NavItem[] = [
  {
    href: "/agora",
    labelKey: "inicio",
    icon: (
      <path d="M3 11l9-7 9 7v9H5v-9" />
    ),
  },
  {
    href: "/agora/certificado",
    labelKey: "certificados",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <circle cx="16" cy="17" r="3" />
        <path d="M14.5 19.5 14 23l2-1 2 1-.5-3.5M7 9h8M7 12h5" />
      </>
    ),
  },
  {
    href: "/agora/cursos",
    labelKey: "cursos",
    icon: (
      <>
        <path d="M4 19V5l8 3 8-3v14l-8 3z" />
        <path d="M12 8v14" />
      </>
    ),
  },
  {
    href: "/agora/progreso",
    labelKey: "progreso",
    icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  },
  {
    href: "/agora/ajustes",
    labelKey: "ajustes",
    icon: (
      <>
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
      </>
    ),
  },
];

// Barra inferior compartida por las pantallas "hub" de Ágora (Cursos,
// Progreso, Ajustes, Certificados). Como estas pantallas no tienen el menú
// del sitio, el último botón ("Spartans 8327") es la forma de volver — igual
// que BackToSiteLink en la portada, pero integrado a esta barra.
export default function AgoraNavBar() {
  const t = useTranslations("agora.navbar");
  const pathname = usePathname();

  return (
    <nav className="agora-navbar" aria-label={t("inicio")}>
      {ITEMS.map((item) => {
        const active = item.href === "/agora" ? pathname === "/agora" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="agora-navbar__item"
            aria-current={active ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {item.icon}
            </svg>
            {t(item.labelKey)}
          </Link>
        );
      })}
      <Link href="/" className="agora-navbar__item agora-navbar__item--salir">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
          <path d="M21 12H5" />
        </svg>
        {t("volver")}
      </Link>
    </nav>
  );
}
