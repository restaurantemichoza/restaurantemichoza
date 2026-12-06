import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Intro } from "@/components/site/intro";
import { MobileBar } from "@/components/site/mobile-bar";
import { getMenus, getSettings } from "@/lib/data";
import { SiteProvider } from "@/lib/live";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, menus] = await Promise.all([getSettings(), getMenus()]);
  return (
    <SiteProvider initial={{ settings, menus }}>
      <Intro />
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:text-ink">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">{children}</main>
      <Footer />
      <MobileBar />
    </SiteProvider>
  );
}
