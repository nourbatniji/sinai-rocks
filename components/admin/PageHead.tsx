import Link from "next/link";
import type { ReactNode } from "react";

// The top of a dashboard page: a way back, the title, and buttons on the right.
export function PageHead({
  title,
  back,
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <div className="admin-head">
      <div>
        {back && (
          <Link className="admin-back" href={back.href}>
            ← {back.label}
          </Link>
        )}
        <h1>{title}</h1>
      </div>
      {children && <div className="admin-head-actions">{children}</div>}
    </div>
  );
}
