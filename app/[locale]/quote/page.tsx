import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { QuoteForm } from "@/components/quote/QuoteForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getContactInfo } from "@/lib/content";
import { getQuoteOptions } from "@/lib/stones";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "QuotePage" });
  return { title: t("metaTitle") };
}

export default async function QuotePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, { stones, finishes }, contact] = await Promise.all([
    getTranslations("QuotePage"),
    getQuoteOptions(locale),
    getContactInfo(locale),
  ]);

  return (
    // "on-quote" hides the phone action bar: this page is already the quote form.
    <div className="on-quote">
      <QuoteForm
        crumbs={<Breadcrumbs items={[{ label: t("breadcrumb") }]} />}
        stones={stones}
        finishes={finishes}
        contact={contact}
      />
    </div>
  );
}
