import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "commons.wikimedia.org",
      },
    ],
  },
  outputFileTracingIncludes: {
    "/*": [
      "./prisma/template.db",
      "./prisma/migrations/**/*",
      "./node_modules/.prisma/client/**/*",
    ],
  },
};

export default nextConfig;
