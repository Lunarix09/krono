import type { NextConfig } from "next";

const previewHost = process.env.KRONO_PREVIEW_HOST;

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "127.0.0.1:3000",
        ...(previewHost ? [previewHost] : []),
      ],
    },
  },
};

export default nextConfig;
