import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: "/VANTA.github.io",
  assetPrefix: "/VANTA.github.io",
};

export default nextConfig;
