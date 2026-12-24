"use client";

import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";

// A link that gets the "on" class while the visitor is on that page (or one under it).
export function NavLink({
  href,
  matches = [href],
  className,
  children,
}: {
  href: string;
  matches?: string[];
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = matches.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <Link
      href={href}
      className={active ? `${className ?? ""} on`.trim() : className}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
