import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // GitHub Pages serves from /VANTA.github.io subdirectory for project sites
  // For user/org sites (maetriqs.github.io), basePath is empty
  basePath: "",
};

export default nextConfig;
