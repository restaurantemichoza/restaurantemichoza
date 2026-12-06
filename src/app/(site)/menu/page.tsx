import { getMenus } from "@/lib/data";
import { RedirectTo } from "@/components/site/redirect-to";

export const metadata = { robots: { index: false } };

export default async function MenuIndex() {
  const menus = await getMenus();
  return <RedirectTo href={`/menu/${menus[0]?.slug ?? "mi-choza"}`} />;
}
