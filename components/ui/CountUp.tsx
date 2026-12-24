"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 1600;
const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

// A number that counts up from 0 when it scrolls into view.
// The server renders the final value, so it also reads correctly without JavaScript.
export function CountUp({ value }: { value: string | number }) {
  const text = String(value);
  const liveRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const live = liveRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Only whole numbers count up. Anything else (like "20+") stays as written.
    if (!live || reduceMotion || !/^\d+$/.test(text)) return;

    const target = Number(text);
    let frame = 0;
    live.textContent = "0";

    const start = () => {
      const startedAt = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - startedAt) / DURATION_MS, 1);
        live.textContent = String(Math.round(target * easeOut(progress)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { threshold: 0.6 },
    );
    observer.observe(live);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text]);

  // The hidden copy holds the final width, so the label next to the number does not move while counting.
  return (
    <b className="count">
      <i ref={liveRef}>{text}</i>
      <i aria-hidden="true">{text}</i>
    </b>
  );
}
