import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CardSampleButton } from "@/components/samples/buttons";
import { ArrowIcon } from "@/components/ui/icons";
import type { StoneCardData } from "@/lib/stones";

// One stone in a grid: photo, name and type. With showFinishes, the first finishes appear on hover.
// "sizes" is wider than the square box, because the photo is wide and its sides are cropped.
export async function StoneCard({
  stone,
  showFinishes = false,
  sizes = "(max-width: 820px) 100vw, 44vw",
}: {
  stone: StoneCardData;
  showFinishes?: boolean;
  sizes?: string;
}) {
  const t = await getTranslations("Stone");
  const href = `/stone/${stone.slug}`;

  return (
    <article className="card">
      <div className="phw">
        <Link href={href} className="ph">
          <Image
            src={stone.image}
            alt={stone.name}
            fill
            sizes={sizes}
          />
          {!stone.hasPhoto && <span className="soon">{t("photoSoon")}</span>}
          {showFinishes && (
            <span className="fin">{stone.finishes.join(" · ")}</span>
          )}
        </Link>
        <CardSampleButton slug={stone.slug} name={stone.name} />
      </div>
      <Link href={href} className="cap">
        <div>
          <h3 className="h3">{stone.name}</h3>
          <p className="meta">
            {t(`type.${stone.type}`)}
            <i>•</i>
            {t("origin")}
          </p>
        </div>
        <ArrowIcon />
      </Link>
    </article>
  );
}
