import { getLocale, getTranslations } from "next-intl/server";
import { BarBoxButton } from "@/components/samples/buttons";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { getContactInfo } from "@/lib/content";

// The bar fixed to the bottom of the screen on phones: catalog, call, WhatsApp and the sample box.
export async function MobileCtaBar() {
  const locale = await getLocale();
  const [t, contact] = await Promise.all([getTranslations("Footer"), getContactInfo(locale)]);

  return (
    <div className="mcta">
      <Link className="btn btn-primary" href="/contact?catalog=1">
        {t("requestCatalog")} <ArrowIcon />
      </Link>
      <a className="btn btn-ghost sq" href={contact.phoneHref} aria-label={t("call")}>
        <PhoneIcon />
      </a>
      <a
        className="btn btn-ghost sq"
        href={contact.whatsappHref}
        target="_blank"
        rel="noopener"
        aria-label="WhatsApp"
      >
        <WhatsAppIcon />
      </a>
      <BarBoxButton />
    </div>
  );
}
