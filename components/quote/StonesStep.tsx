import Image from "next/image";
import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { STONE_TYPES } from "@/lib/domain";
import type { SampleStone } from "@/lib/stones";

// Step 1: which stones, and whether to send samples of them.
export function StonesStep({
  stones,
  chosen,
  samples,
  onChosen,
  onSamples,
}: {
  stones: SampleStone[];
  chosen: string[]; // stone slugs
  samples: boolean;
  onChosen: (slugs: string[]) => void;
  onSamples: (samples: boolean) => void;
}) {
  const t = useTranslations("QuotePage");
  const tStone = useTranslations("Stone");

  return (
    <div className="qpane on">
      <h2 className="h3">{t("stones.title")}</h2>
      <p>{t("stones.text")}</p>
      {STONE_TYPES.map((type) => (
        <Fragment key={type}>
          <h6 className="pickh">{tStone(`type.${type}`)}</h6>
          <div className="pick">
            {stones
              .filter((stone) => stone.type === type)
              .map((stone) => (
                <label key={stone.slug}>
                  <input
                    type="checkbox"
                    checked={chosen.includes(stone.slug)}
                    onChange={(event) =>
                      onChosen(
                        event.target.checked
                          ? [...chosen, stone.slug]
                          : chosen.filter((slug) => slug !== stone.slug),
                      )
                    }
                  />
                  <Image src={stone.image} alt="" width={44} height={44} sizes="44px" />
                  <div>
                    <b>{stone.name}</b>
                    <small>{tStone(`type.${stone.type}`)}</small>
                  </div>
                </label>
              ))}
          </div>
        </Fragment>
      ))}
      <label className="qcheck">
        <input
          type="checkbox"
          checked={samples}
          onChange={(event) => onSamples(event.target.checked)}
        />
        {t("stones.samples")}
      </label>
    </div>
  );
}
