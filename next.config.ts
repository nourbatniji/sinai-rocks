import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Lets the dev server (hot reload) work when the site is opened from another device on the same network.
  allowedDevOrigins: ["192.168.*.*"],
  images: {
    // Next.js compresses photos at quality 75 by default, which shows on these small sources.
    // With one allowed value, every <Image> is served at this quality.
    // Once the client's large photos are in, 80-85 is enough and lighter.
    qualities: [90],
    // The widths a photo may be sent in. The largest is 2560 instead of the default 3840:
    // sharp on every screen, without files of 1 MB and more.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
};

export default withNextIntl(nextConfig);
