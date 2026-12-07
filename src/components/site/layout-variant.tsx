/**
 * Muestra su contenido solo cuando la estructura activa (html[data-layout]) está en `show`.
 * Todas las variantes vienen en el HTML estático y el CSS oculta las demás:
 * así el cambio de estructura es instantáneo y no hay parpadeo al cargar.
 */
export function L({ show, children }: { show: string; children: React.ReactNode }) {
  return (
    <div className="lv" data-l={show}>
      {children}
    </div>
  );
}
