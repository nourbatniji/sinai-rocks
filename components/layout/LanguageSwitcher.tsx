"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { languageNames } from "@/i18n/languages";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ChevronDownIcon, GlobeIcon } from "@/components/ui/icons";

// Desktop: a dropdown in the header. Each link opens the same page in another language.
export function LanguageMenu({ label }: { label: string }) {
  const currentLocale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // While open: a click outside or the Escape key closes the menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={open ? "langdd open" : "langdd"} ref={menuRef}>
      <button
        type="button"
        className="lang"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <GlobeIcon />
        <span>{currentLocale.toUpperCase()}</span>
        <ChevronDownIcon />
      </button>
      <ul>
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              className={locale === currentLocale ? "on" : undefined}
              onClick={() => setOpen(false)}
            >
              {languageNames[locale]}
              <em>{locale.toUpperCase()}</em>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Phones: all languages shown as small buttons at the bottom of the mobile menu.
