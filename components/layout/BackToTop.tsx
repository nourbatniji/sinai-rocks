"use client";

import { UpIcon } from "@/components/ui/icons";

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="totop"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span>{label}</span> <UpIcon />
    </button>
  );
}
