"use client";

import { useEffect, useState, type ReactNode } from "react";

const HIDE_AFTER_PX = 300;

// The header stays at the top. It slides away when scrolling down and returns when scrolling up.
export function StickyHeader({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > HIDE_AFTER_PX && y > lastY);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <header className={hidden ? "hdr hide" : "hdr"}>{children}</header>;
}
