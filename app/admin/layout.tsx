import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Sinai Rock Admin", template: "%s · Sinai Rock Admin" },
  robots: { index: false, follow: false }, // keep it out of Google
};

// Always read fresh data: a dashboard page is never saved for the next visit.
export const dynamic = "force-dynamic";

// The frame of every admin page, the login page included.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
