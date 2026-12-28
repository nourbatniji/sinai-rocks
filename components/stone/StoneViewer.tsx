"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { SampleButton } from "@/components/samples/buttons";
import { ArrowIcon, ArrowLeftIcon, ArrowRightIcon, BoxIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { StoneType } from "@/lib/domain";

// An on-screen impression of each finish, applied to the stone photo. Not a real sample.
const FINISH_PREVIEWS: Record<string, string> = {
  honed: "saturate(.82) contrast(.9) brightness(1.04)",
  polished: "saturate(1.12) contrast(1.1) brightness(1.02)",
  brushed: "saturate(.9) contrast(.96) brightness(.98) sepia(.08)",
  flamed: "saturate(.55) contrast(.82) brightness(1.1)",
  sandblasted: "saturate(.6) contrast(.8) brightness(1.12)",
  bushhammered: "saturate(.5) contrast(.78) brightness(1.15)",
  tumbled: "saturate(.8) contrast(.85) brightness(1.05) sepia(.1)",
  acid: "saturate(.75) contrast(.88) brightness(1.06)",
  chisel: "saturate(.8) contrast(1.05) brightness(1.02)",
  antique: "saturate(.78) contrast(.86) brightness(1.03) sepia(.12)",
  sawcut: "saturate(.7) contrast(.85) brightness(1.08)",
  splitface: "saturate(.85) contrast(1.15) brightness(.95)",
};

type Props = {
  stone: {
    slug: string;
    name: string;
    type: StoneType;
    image: string;
    hasPhoto: boolean;
    description: string;
    finishes: { slug: string; name: string }[];
  };
  // Photos shown after the stone itself (from the project that used it).
  morePhotos: string[];
};

// The top of the stone page: the photos on one side, the stone and its options on the other.
export function StoneViewer({ stone, morePhotos }: Props) {
  const t = useTranslations("StonePage");
  const tStone = useTranslations("Stone");
  const photos = [stone.image, ...morePhotos];

  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [finish, setFinish] = useState(0);
  const [thickness, setThickness] = useState(0);
  const [format, setFormat] = useState(0);

  const selected = stone.finishes[finish];
  const showsStone = photo === 0;
  const showsPreview = showsStone && stone.hasPhoto && selected !== undefined;

  function showPhoto(next: number) {
    setPhoto((next + photos.length) % photos.length);
    setZoom(false);
  }

  // While zoomed in, the enlarged area follows the mouse.
  function followMouse(event: MouseEvent<HTMLDivElement>) {
    if (!zoom) return;
    const box = event.currentTarget.getBoundingClientRect();
    const image = event.currentTarget.querySelector("img");
    if (!image) return;
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    image.style.transformOrigin = `${x}% ${y}%`;
  }

  const count = (value: number) => String(value).padStart(2, "0");

  return (
    <section className="sd">
      <div>
        <div
          className={zoom ? "main zoom" : "main"}
          onClick={() => setZoom(!zoom)}
          onMouseMove={followMouse}
        >
          <Image
            src={photos[photo]}
            alt={stone.name}
            fill
            sizes="(max-width: 820px) 100vw, 55vw"
            loading="eager"
            fetchPriority="high"
            style={{ filter: showsPreview ? FINISH_PREVIEWS[selected.slug] : "none" }}
          />
          {showsPreview && <span className="badge">{t("preview", { finish: selected.name })}</span>}
          {showsStone && !stone.hasPhoto && <span className="soon">{tStone("photoSoon")}</span>}
        </div>

        {photos.length > 1 && (
          <div className="thumbs">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                className={i === photo ? "on" : undefined}
                aria-label={t("photos.show", { number: i + 1 })}
                aria-pressed={i === photo}
                onClick={() => showPhoto(i)}
              >
                <Image src={src} alt="" width={84} height={72} />
              </button>
            ))}
            <div className="cnt">
              <span id="gidx">
                {count(photo + 1)} / {count(photos.length)}
              </span>
              <button type="button" aria-label={t("photos.previous")} onClick={() => showPhoto(photo - 1)}>
                <ArrowLeftIcon />
              </button>
              <button type="button" aria-label={t("photos.next")} onClick={() => showPhoto(photo + 1)}>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="info">
        <span className="eyebrow ruled">{t(`eyebrow.${stone.type}`)}</span>
        <h1 className="h1">{stone.name}</h1>
        <p>{stone.description}</p>

        {stone.finishes.length > 0 && (
          <Options
            label={t("finish")}
            hint={stone.hasPhoto ? t("finishHint") : undefined}
            options={stone.finishes.map((item) => item.name)}
            selected={finish}
            onSelect={(i) => {
              setFinish(i);
              showPhoto(0);
            }}
          />
        )}
        <Options
          label={t("thickness")}
          options={["20 mm", "30 mm", t("thicknessCustom")]}
          selected={thickness}
          onSelect={setThickness}
        />
        <Options
          label={t("format")}
          options={[t("formats.slabs"), t("formats.tiles"), t("formats.blocks"), t("formats.cut")]}
          selected={format}
          onSelect={setFormat}
        />

        <div className="acts">
          <Link className="btn btn-primary" href={`/contact?catalog=1&stone=${stone.slug}`}>
            {t("catalog")} <ArrowIcon />
          </Link>
          <SampleButton slug={stone.slug} />
        </div>
        {!stone.hasPhoto && <p className="infonote">{t("photosOnWay")}</p>}
        <p className="note">
          <BoxIcon /> {t("freeSamples")}
        </p>
      </div>
    </section>
  );
}

// One row of choices, such as the thickness.
function Options({
  label,
  hint,
  options,
  selected,
  onSelect,
}: {
  label: string;
  hint?: string;
  options: string[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="opt">
      <h6>
        {label}
        {hint && <span>{hint}</span>}
      </h6>
      <div className="seg" role="group" aria-label={label}>
        {options.map((option, i) => (
          <button
            key={option}
            type="button"
            className={i === selected ? "on" : undefined}
            aria-pressed={i === selected}
            onClick={() => onSelect(i)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
