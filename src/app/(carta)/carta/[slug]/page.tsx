import { CartaPage, cartaMetadata } from "@/components/carta/carta-page";
import { getCartas } from "@/lib/data";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCartas()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = (await getCartas()).find((x) => x.slug === slug);
  return cartaMetadata(c?.title ?? "Restaurante Mi Choza");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CartaPage slug={slug} />;
}
