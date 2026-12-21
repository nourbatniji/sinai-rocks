import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

// Temporary page: proves languages, RTL, fonts and the design work together.
// The real home page is built in the "Public website" phase.
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  return (
    <main className="wrap" style={{ paddingBlock: 96 }}>
      <p className="eyebrow">{t("eyebrow")}</p>
      <h1 className="h-display">{t("title")}</h1>
      <p className="lead" style={{ margin: "24px 0 40px" }}>
        {t("lead")}
      </p>
      <span className="btn btn-primary">{t("cta")}</span>
      <p className="meta" style={{ marginTop: 48 }}>
        {routing.locales.map((l) => (
          <Link key={l} href={`/${l}`} style={{ marginInlineEnd: 16 }}>
            {l.toUpperCase()}
          </Link>
        ))}
      </p>
    </main>
  );
}
