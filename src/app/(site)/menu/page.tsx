import { redirect } from "next/navigation";
import { getMenus } from "@/lib/data";

export default async function MenuIndex() {
  const menus = await getMenus();
  redirect(`/menu/${menus[0]?.slug ?? "mi-choza"}`);
}
