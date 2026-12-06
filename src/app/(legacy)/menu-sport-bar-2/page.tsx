import { RedirectTo } from "@/components/site/redirect-to";

export const metadata = { robots: { index: false } };

/** URL del sitio anterior: redirige a la nueva. */
export default function Page() {
  return <RedirectTo href="/menu/sports-bar" />;
}
