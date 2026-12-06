import { getEvents, getFeaturedItems, getGallery, getPromotions, getSpaces } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { RestaurantJsonLd } from "@/components/site/json-ld";
import { HomeView } from "@/components/views/home-view";

export function generateMetadata() {
  return pageMetadata({ path: "/" });
}

export default async function HomePage() {
  const [featured, promos, spaces, gallery, events] = await Promise.all([getFeaturedItems(), getPromotions(), getSpaces(), getGallery(), getEvents()]);
  return (
    <>
      <RestaurantJsonLd />
      <HomeView initial={{ featured, promos, spaces, gallery, events }} />
    </>
  );
}
