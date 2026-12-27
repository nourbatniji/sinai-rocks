import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getSampleStones } from "@/lib/stones";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { SampleBoxProvider } from "@/components/samples/SampleBoxProvider";
import "../fonts.css";
import "../globals.css";

export const metadata: Metadata = {
  title: "Sinai Rock — Egyptian Marble & Granite",
};

export const viewport: Viewport = {
  themeColor: "#F4F1EC",
};

// Nothing is built ahead of time: each page is built on its first visit, then cached.
// (The build does not need the database this way.)
export function generateStaticParams() {
  return [];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const stones = await getSampleStones(locale);

  // data-scroll-behavior lets Next jump to the top on a page change,
  // while links inside a page still scroll smoothly (see globals.css).
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider>
          <SampleBoxProvider stones={stones}>
            <Header />
            <main>{children}</main>
            <Footer />
            <MobileCtaBar />
          </SampleBoxProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
