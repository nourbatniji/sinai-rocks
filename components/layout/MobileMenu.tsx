"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { useSampleBox } from "@/components/samples/SampleBoxProvider";

// The burger button and the full-screen menu on phones and tablets.
// The menu content is passed in as children, so it stays server-rendered.
export function MobileMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { open: boxOpen } = useSampleBox();

  // The sample box takes over the screen, so the menu gives way to it.
  if (boxOpen && open) setOpen(false);

  // While the menu is open: keep the page behind it still, and let Escape close it.
  // The scroll lock goes on <html>, not <body>: locking <body> makes the sticky header
  // jump back to the top of the page and leaves an empty strip above the menu.
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Tapping a link closes the menu.
  const closeOnLinkClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className={open ? "burger open" : "burger"}
        aria-label={label}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <i />
        <i />
      </button>
      <div
        id="mobile-menu"
        className={open ? "mnav open" : "mnav"}
        onClick={closeOnLinkClick}
      >
        {children}
      </div>
    </>
  );
}
