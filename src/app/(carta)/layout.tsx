import { VisitTracker } from "@/components/site/visit-tracker";

/** Cartas del código QR: pantalla completa, sin encabezado del sitio */
export default function CartaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <VisitTracker />
    </>
  );
}
