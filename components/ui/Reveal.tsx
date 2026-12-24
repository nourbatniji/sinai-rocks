"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Fades its content in once, when it scrolls into view. The animation itself is in globals.css (.rv).
export function Reveal({
  className = "",
  role,
  children,
}: {
  className?: string;
  role?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} role={role} className={["rv", shown && "in", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
