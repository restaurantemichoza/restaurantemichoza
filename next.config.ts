import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://titkgoqfebhmuydyltsw.supabase.co";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [new URL(`${supabaseUrl}/storage/v1/object/public/**`)],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "X-Frame-Options", value: "DENY" }] },
    ];
  },
  async redirects() {
    // URLs del sitio anterior (WordPress) → nuevas
    return [
      { source: "/menu-mi-choza-2", destination: "/menu/mi-choza", permanent: true },
      { source: "/menu-sport-bar-2", destination: "/menu/sports-bar", permanent: true },
      { source: "/menu-ta-rico", destination: "/menu/ta-rico", permanent: true },
      { source: "/contactenos", destination: "/contacto", permanent: true },
      { source: "/videos", destination: "/galeria", permanent: true },
      { source: "/wp-admin/:path*", destination: "/admin", permanent: false },
    ];
  },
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
