import type { NextConfig } from "next";

// Static export for Firebase Hosting (Spark plan). Security and cache headers live in firebase.json.
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
