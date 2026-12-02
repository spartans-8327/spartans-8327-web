import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  Lilita_One,
  Nunito,
  Cinzel,
  Great_Vibes,
  Anton,
  Bangers,
  Bungee,
  Special_Elite,
  VT323,
  Share_Tech_Mono,
} from "next/font/google";
import { AgoraProgressProvider } from "@/lib/agora/progress-context";
import "./agora.css";

// Tipografías exclusivas de Ágora. Al vivir en este layout (no en el layout
// raíz del sitio), next/font solo las agrega al paquete de JS/CSS de las
// páginas que cuelgan de /agora — el resto del sitio no las descarga.
const lilitaOne = Lilita_One({
  variable: "--font-agora-titulo",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-agora-cuerpo",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-agora-certificado",
  subsets: ["latin"],
  weight: ["600", "800"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-agora-firma",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const anton = Anton({
  variable: "--font-agora-victoria",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const bangers = Bangers({
  variable: "--font-agora-comic",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const bungee = Bungee({
  variable: "--font-agora-neon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const specialElite = Special_Elite({
  variable: "--font-agora-maquina",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const vt323 = VT323({
  variable: "--font-agora-terminal",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-agora-holograma",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const agoraFontVars = [
  lilitaOne.variable,
  nunito.variable,
  cinzel.variable,
  greatVibes.variable,
  anton.variable,
  bangers.variable,
  bungee.variable,
  specialElite.variable,
  vt323.variable,
  shareTechMono.variable,
].join(" ");

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agora.meta" });
  const title = t("title");
  const description = t("description");
  return {
    title: {
      default: title,
      template: `%s · Ágora Spartans`,
    },
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function AgoraLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`agora ${agoraFontVars}`}>
      <AgoraProgressProvider>{children}</AgoraProgressProvider>
    </div>
  );
}
