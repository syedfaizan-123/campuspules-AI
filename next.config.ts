import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Report photos: up to 4 files, 5 MB each, validated again on the server.
      bodySizeLimit: "24mb",
    },
  },
};

export default nextConfig;
