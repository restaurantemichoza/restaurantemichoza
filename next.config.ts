import type { NextConfig } from "next";

/**
 * Sitio 100 % estático para GitHub Pages.
 * - Las páginas se generan al compilar (GitHub Actions) con los datos de Supabase.
 * - En el navegador, cada página vuelve a leer Supabase: lo que se guarda en el panel se ve al instante.
 * - NEXT_PUBLIC_BASE_PATH = carpeta del sitio en GitHub Pages ("/michoza-web"), vacío con dominio propio.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
