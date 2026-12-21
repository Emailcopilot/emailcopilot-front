import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "4013-105-190-239-119.ngrok-free.app",
    "http://localhost:3000",
    "local.emailcopilot.io",
  ],
  async redirects() {
    return [{ source: "/pricing", destination: "/#pricing", permanent: true }];
  },
};

export default nextConfig;
