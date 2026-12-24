import { getLocale, getTranslations } from "next-intl/server";
import { CountUp } from "@/components/ui/CountUp";
import { getSiteStats } from "@/lib/stats";

// The strip of four numbers under the cover.
export async function TrustStrip() {
  const locale = await getLocale();
  const [t, stats] = await Promise.all([getTranslations("Trust"), getSiteStats(locale)]);

  const cells = [
    { key: "founded", value: stats.founded },
    { key: "countries", value: stats.countries },
    { key: "stones", value: stats.stones },
    { key: "finishes", value: stats.finishes },
  ] as const;

  return (
    <section className="trust">
      <div className="wrap">
        {cells.map(({ key, value }) => (
          <div className="cell" key={key}>
            <CountUp value={value} />
            <span>{t(key)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
