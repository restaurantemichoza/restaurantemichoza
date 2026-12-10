import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Menú y pedidos en su mesa | Mi Choza",
  description: "Vea el menú de Restaurante Mi Choza y pida desde su mesa.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function MesaLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#f6f7fb] font-sans text-slate-900 [color-scheme:light]">{children}</div>;
}
