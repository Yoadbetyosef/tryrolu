import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pictures, films and fonts are kept by the browser instead of being re-checked on every visit.
  // When a picture is replaced, give the new file a new name so everyone gets it straight away.
  // Home page = the Glass design (public/glass). The previous home stays at /classic.
  // Product pages = public/glass/products/<name>.html, opened as /products/<name>.
  // Legal pages = public/glass/legal/<name>.html, opened as /terms-of-use and /privacy-policy.
  // Get started questionnaire = public/glass/start.html, opened as /start?f=<questionnaire>.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/glass/index.html" }, { source: "/products/:slug", destination: "/glass/products/:slug.html" }, { source: "/terms-of-use", destination: "/glass/legal/terms-of-use.html" }, { source: "/privacy-policy", destination: "/glass/legal/privacy-policy.html" }, { source: "/start", destination: "/glass/start.html" }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      { source: "/glass/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
      { source: "/assets/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/assets/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
      { source: "/assets/vid/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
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
