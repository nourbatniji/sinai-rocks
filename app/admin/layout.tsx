import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import "./admin.css";

export const metadata: Metadata = {
  title: "Sinai Rock Admin",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="admin">
        <aside className="admin-side">
          <span className="admin-brand">Sinai Rock</span>
          <AdminNav />
        </aside>
        <main className="admin-main">{children}</main>
      </body>
    </html>
  );
}