import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/contact/ContactForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getContactInfo } from "@/lib/content";
import { getContactOptions } from "@/lib/stones";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  return { title: t("metaTitle") };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, { stones, finishes }, contact] = await Promise.all([
    getTranslations("ContactPage"),
    getContactOptions(locale),
    getContactInfo(locale),
  ]);

  return (
    // "on-contact" hides the phone action bar: this page is already the contact form.
    <div className="on-contact">
      <ContactForm
        crumbs={<Breadcrumbs items={[{ label: t("breadcrumb") }]} />}
        stones={stones}
        finishes={finishes}
        contact={contact}
      />
    </div>
  );
}
