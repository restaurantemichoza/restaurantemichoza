import { getMenus, getSettings } from "@/lib/data";
import { mediaUrl } from "@/lib/format";

/** Datos estructurados (Schema.org) para que Google muestre la ficha del restaurante. */
export async function RestaurantJsonLd() {
  const [s, menus] = await Promise.all([getSettings(), getMenus()]);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com";
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${site}/#restaurant`,
    name: s.name,
    slogan: s.slogan,
    description: s.seo_description,
    url: site,
    logo: `${site}/brand/logo-full.webp`,
    image: [s.og_image, ...s.hero_images].filter(Boolean).map((p) => mediaUrl(p)),
    telephone: s.phone ? `+505 ${s.phone}` : undefined,
    email: s.email ?? undefined,
    priceRange: "C$100 – C$1,200",
    servesCuisine: ["Nicaragüense", "Parrilla", "Mariscos", "Comida típica"],
    acceptsReservations: true,
    paymentAccepted: "Efectivo, tarjeta de crédito, tarjeta de débito",
    currenciesAccepted: "NIO, USD",
    foundingDate: String(s.founded_year ?? 1992),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Carretera salida a Managua",
      addressLocality: "Juigalpa",
      addressRegion: "Chontales",
      addressCountry: "NI",
    },
    geo: { "@type": "GeoCoordinates", latitude: 12.11559, longitude: -85.37295 },
    hasMap: s.maps_url ?? undefined,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    hasMenu: menus.map((m) => ({ "@type": "Menu", name: m.name, url: `${site}/menu/${m.slug}` })),
    sameAs: [s.facebook_url, s.instagram_url, s.tiktok_url].filter(Boolean),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
