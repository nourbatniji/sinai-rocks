import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "./icons";

// "Home > ... > this page". The last item is the current page and has no link.
export async function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const t = await getTranslations("Common");

  return (
    <nav className="crumbs" aria-label={t("breadcrumb")}>
      <Link href="/">{t("home")}</Link>
      {items.map((item) => (
        <Fragment key={item.label}>
          <ChevronRightIcon />
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span className="cur" aria-current="page">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
