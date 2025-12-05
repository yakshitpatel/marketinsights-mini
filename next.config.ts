import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push({
        "puppeteer-core": "commonjs puppeteer-core",
        "@sparticuz/chromium": "commonjs @sparticuz/chromium",
      });
    }
    return config;
  },
};

export default nextConfig;
