import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Lets the dev server (hot reload) work when the site is opened from another device on the same network.
  allowedDevOrigins: ["192.168.*.*"],
};

export default withNextIntl(nextConfig);
