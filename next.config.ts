import type { NextConfig } from "next";

const apiURL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/ixvyxhmv/image/upload/**",
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: false,

  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiURL}/api/auth/:path*`,
      },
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

