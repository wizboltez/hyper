import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    const entries = [
      ["/flower-cat", ""],
      ["/flower-cat/stickers", "face-stickers"],
      ["/flower-cat/icons", "glass-icons"],
      ["/flower-cat/coins", "mood-clips"],
    ];
    return entries.flatMap(([path, slug]) => [path, path + "/index.html"].map(source => ({
      source, destination: slug ? "/#" + slug : "/", permanent: false,
    })));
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
