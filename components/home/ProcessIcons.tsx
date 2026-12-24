import type { ReactNode } from "react";

// One drawing per production stage (styled by ".pstep svg" in globals.css).
const ICONS: Record<string, ReactNode> = {
  quarry: (
    <>
      <path d="M6 38h36M8 38V27h10v-7h10v-7h12v25" />
      <path d="M18 27h10M28 20h12M8 32h34" />
    </>
  ),
  block: (
    <>
      <path d="M8 16 24 9l16 7v17l-16 7-16-7z" />
      <path d="M8 16l16 7 16-7M24 23v17" />
      <path d="M14 30l4 1.8" />
    </>
  ),
  slab: <path d="M12 10l8-3v30l-8 3zM20 7l8 3v30l-8-3M28 10l8-3v30l-8 3" />,
  finish: (
    <>
      <path d="M6 34l18-10 18 10-18 8z" />
      <path d="M14 30l14 8M20 27l14 8" />
      <path d="M34 8v8M30 12h8M40 18v4M38 20h4" />
    </>
  ),
  delivery: (
    <>
      <path d="M4 14h26v20H4zM30 20h8l6 7v7H30" />
      <circle cx="12" cy="35" r="3" fill="var(--sand)" />
      <circle cx="36" cy="35" r="3" fill="var(--sand)" />
      <path d="M10 14v20M16 14v20M22 14v20" />
    </>
  ),
};

export function ProcessIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
