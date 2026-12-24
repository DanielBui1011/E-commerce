import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // App Hosting cấp FIREBASE_WEBAPP_CONFIG lúc build; local lấy từ .env.local
    NEXT_PUBLIC_FIREBASE_CONFIG:
      process.env.NEXT_PUBLIC_FIREBASE_CONFIG || process.env.FIREBASE_WEBAPP_CONFIG || "",
  },
};

export default nextConfig;
