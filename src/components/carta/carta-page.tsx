import { getCartas } from "@/lib/data";
import { CartaViewer } from "./carta-viewer";

/** Página de una carta (se genera al compilar y se actualiza en vivo al abrirla) */
export async function CartaPage({ slug, fromQuery = false }: { slug: string; fromQuery?: boolean }) {
  const cartas = await getCartas();
  return <CartaViewer initial={cartas} slug={slug} fromQuery={fromQuery} />;
}

export const cartaMetadata = (title: string, index = true) => ({
  title: `Menú · ${title}`,
  description: `Menú de ${title}: platos, bebidas y precios.`,
  robots: index ? undefined : { index: false },
});
