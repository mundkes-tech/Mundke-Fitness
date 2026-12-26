import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  /*
   * Fixed at build time: the page also regenerates in the background at run
   * time, where a different (or missing) ALLOW_INDEXING would flip its robots
   * meta away from robots.txt. Not a secret ("true" or empty).
   */
  env: {
    ALLOW_INDEXING: process.env.ALLOW_INDEXING === "true" ? "true" : "",
  },
  /*
   * The site is one page. The old pages redirect permanently (308) to their
   * section; query hints (e.g. /trial?plan=quarterly) are kept and moved into
   * the hash by components/onepage/HashNav.tsx.
   */
  async redirects() {
    return [
      { source: "/programmes", destination: "/#programmes", permanent: true },
      { source: "/plans", destination: "/#plans", permanent: true },
      { source: "/diet", destination: "/#diet", permanent: true },
      { source: "/trial", destination: "/#trial", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/privacy", destination: "/#privacy", permanent: true },
    ];
  },
  partialPrefetching: true,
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
