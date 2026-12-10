import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Inter, Lobster, Oswald, Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { THEME_SCRIPT } from "@/components/site/theme-toggle";
import { asset } from "@/lib/format";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["SOFT", "opsz"] });
// Fuente de títulos para los estilos elegantes (solo se descarga si el estilo la usa)
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", preload: false, weight: ["500", "600", "700"] });
// Fuentes de las estructuras Pizarra (a mano), Suiza (grotesca) y Retro (rótulo de diner)
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap", preload: false, weight: ["500", "700"] });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap", preload: false, weight: ["400", "500", "700"] });
const lobster = Lobster({ subsets: ["latin"], variable: "--font-lobster", display: "swap", preload: false, weight: "400" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com"),
  applicationName: "Restaurante Mi Choza",
  icons: {
    icon: [{ url: asset("/brand/icon-192.png"), sizes: "192x192", type: "image/png" }],
    apple: [{ url: asset("/brand/icon-180.png"), sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-NI" className={`${inter.variable} ${fraunces.variable} ${oswald.variable} ${playfair.variable} ${caveat.variable} ${grotesk.variable} ${lobster.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
