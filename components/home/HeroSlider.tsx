"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import {
  ArrowIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@/components/ui/icons";

const SLIDE_MS = 6500; // keep equal to the "prog" animation time in globals.css

type Slide = {
  key: string;
  image: string;
  eyebrow: string;
  title: string;
  text: string;
  tagTitle: string;
  tagMeta: string;
};

type Labels = {
  explore: string;
  catalog: string;
  previous: string;
  next: string;
};

// True when the visitor asked their system for less motion.
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function HeroSlider({
  slides,
  labels,
}: {
  slides: Slide[];
  labels: Labels;
}) {
  const [index, setIndex] = useState(0);
  const reduceMotion = usePrefersReducedMotion();
  const total = slides.length;

  // The other photos wait until the first one is on screen, so they never slow it down.
  const [firstReady, setFirstReady] = useState(false);

  const go = (n: number) => setIndex((n + total) % total);

  // Move to the next slide after a pause. Any change of slide (also a click) restarts the pause.
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % total), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, reduceMotion, total]);

  return (
    <section className="hero" id="hero">
      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.key}
            className={active ? "slide on" : "slide"}
            aria-hidden={!active}
          >
            <div className="media">
              {(i === 0 || active || firstReady) && (
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  sizes="(max-width: 820px) 640px, 1920px"
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "low"}
                  onLoad={() => setFirstReady(true)}
                  onError={() => setFirstReady(true)}
                />
              )}
            </div>
            <div className="copy">
              <span className="eyebrow ruled">{slide.eyebrow}</span>
              <h1 className="h-display">{slide.title}</h1>
              <p>{slide.text}</p>
              <div className="ctas">
                <Link
                  className="btn btn-primary"
                  href="/collection"
                  tabIndex={active ? undefined : -1}
                >
                  {labels.explore} <ArrowIcon />
                </Link>
                <Link
                  className="btn btn-ghost-light"
                  href="/contact?catalog=1"
                  tabIndex={active ? undefined : -1}
                >
                  {labels.catalog} <ArrowIcon />
                </Link>
              </div>
            </div>
            <div className="hero-tag">
              {slide.tagTitle}
              <span>{slide.tagMeta}</span>
            </div>
          </div>
        );
      })}

      <div className="hero-ctl">
        <button
          type="button"
          aria-label={labels.previous}
          onClick={() => go(index - 1)}
        >
          <ArrowLeftIcon />
        </button>
        <span>{`0${index + 1}`}</span>
        <span className="bar">
          <i key={index} className={reduceMotion ? undefined : "run"} />
        </span>
        <span>{`0${total}`}</span>
        <button
          type="button"
          aria-label={labels.next}
          onClick={() => go(index + 1)}
        >
          <ArrowRightIcon />
        </button>
      </div>
    </section>
  );
}
