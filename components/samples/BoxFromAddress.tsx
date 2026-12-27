"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSampleBox } from "./SampleBoxProvider";

// Reads "?from=box" from the address and hands over the stones in the sample box.
// It draws nothing, and needs a Suspense around it (because of useSearchParams).
export function BoxFromAddress({ onRead }: { onRead: (slugs: string[]) => void }) {
  const from = useSearchParams().get("from");
  const { box, ready } = useSampleBox();

  useEffect(() => {
    if (from !== "box" || !ready) return;
    // Taken once: the address is cleaned, so asking for the samples again works too.
    const url = new URL(window.location.href);
    url.searchParams.delete("from");
    window.history.replaceState(null, "", url);
    if (box.length) onRead(box);
  }, [from, ready, box, onRead]);

  return null;
}
