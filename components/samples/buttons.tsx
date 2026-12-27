"use client";

import { useTranslations } from "next-intl";
import { BoxIcon, CheckIcon, PlusIcon } from "@/components/ui/icons";
import { useSampleBox } from "./SampleBoxProvider";

// The box in the header, with the number of samples in it.
export function HeaderBoxButton() {
  const t = useTranslations("SampleBox");
  const { box, added, openBox } = useSampleBox();

  return (
    <button
      type="button"
      className={added ? "boxbtn bump" : "boxbtn"}
      aria-label={t("open", { count: box.length })}
      onClick={openBox}
    >
      <BoxIcon />
      <span className="l">{t("short")}</span>
      {/* A new key restarts the bump animation. */}
      <b key={added} className={box.length ? "has" : undefined}>
        {box.length}
      </b>
    </button>
  );
}

// The box in the bar at the bottom of the screen on phones.
export function BarBoxButton() {
  const t = useTranslations("SampleBox");
  const { box, openBox } = useSampleBox();

  return (
    <button
      type="button"
      className="btn btn-ghost sq"
      aria-label={t("open", { count: box.length })}
      onClick={openBox}
    >
      <BoxIcon />
      <b>{box.length}</b>
    </button>
  );
}

// On the photo of a stone card. Phones show only the plus or the check.
export function CardSampleButton({ slug, name }: { slug: string; name: string }) {
  const t = useTranslations("SampleBox");
  const { box, toggle } = useSampleBox();
  const inBox = box.includes(slug);
  const label = inBox ? t("inBox") : t("add");

  return (
    <button
      type="button"
      className={inBox ? "add in" : "add"}
      aria-label={`${label}: ${name}`}
      onClick={() => toggle(slug)}
    >
      {inBox ? <CheckIcon /> : <PlusIcon />}
      {label}
    </button>
  );
}

// The full-size button on the stone and project pages.
export function SampleButton({ slug }: { slug: string }) {
  const t = useTranslations("SampleBox");
  const { box, toggle } = useSampleBox();
  const inBox = box.includes(slug);

  return (
    <button type="button" className="btn btn-ghost" onClick={() => toggle(slug)}>
      {inBox ? t("inBox") : t("addOne")} {inBox ? <CheckIcon /> : <PlusIcon />}
    </button>
  );
}
