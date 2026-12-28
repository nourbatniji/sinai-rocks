import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Lets the dev server (hot reload) work when the site is opened from another device on the same network.
  allowedDevOrigins: ["192.168.*.*"],
  // The contact form used to be the "Request a quote" page.
  async redirects() {
    return [{ source: "/:locale/quote", destination: "/:locale/contact", permanent: true }];
  },
  images: {
    // With one allowed value, every <Image> is served at this quality. On these large photos
    // 80 looks the same as 90, and the files are about 40% lighter.
    qualities: [80],
    // The widths a photo may be sent in. The largest is 2560 instead of the default 3840:
    // sharp on every screen, without files of 1 MB and more.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
};

export default withNextIntl(nextConfig);
