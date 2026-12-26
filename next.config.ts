import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Plain files, so the same build runs on Vercel and inside the desktop app.
  output: "export"
};

export default nextConfig;
