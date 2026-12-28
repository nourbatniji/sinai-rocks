import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/session";
import { logOut } from "../login/actions";

// The pages with the sidebar: everything except the login page.
export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin">
      <aside className="admin-side">
        <span className="admin-brand">Sinai Rock</span>
        <AdminNav />
        <div className="admin-side-end">
          <a href="/en" target="_blank" rel="noreferrer">
            View website
          </a>
          <form action={logOut}>
            <button type="submit">Log out</button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
