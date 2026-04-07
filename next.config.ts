import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ✅ Silence Turbopack warning + allow webpack fallbacks for browser libs
  turbopack: {},
  
  // Your webpack fallbacks for tesseract.js / pdfjs-dist
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      worker_threads: false,
      canvas: false,
      util: false,
    };
    return config;
  },
};

export default nextConfig;