import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The public categories pages were removed; the library's category filter replaces them.
  async redirects() {
    return [
      { source: "/categories", destination: "/library", permanent: true },
      { source: "/categories/:slug", destination: "/library?category=:slug", permanent: true },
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
