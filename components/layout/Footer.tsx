import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getContactInfo } from "@/lib/content";
import {
  ArrowIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { BackToTop } from "./BackToTop";

const EXPLORE_LINKS = [
  { key: "collection", href: "/collection" },
  { key: "process", href: "/#process" },
  { key: "projects", href: "/projects" },
  { key: "about", href: "/about" },
] as const;

// Placeholder links, as in the prototype: the real profile addresses are still to be provided.
const SOCIAL_LINKS = [
  { name: "Instagram", href: "#", Icon: InstagramIcon },
  { name: "LinkedIn", href: "#", Icon: LinkedInIcon },
];

export async function Footer() {
  const locale = await getLocale();
  const [t, contact] = await Promise.all([getTranslations("Footer"), getContactInfo(locale)]);

  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="cols">
          <div>
            <Image src="/img/logo-light.webp" alt={t("logoAlt")} width={890} height={338} sizes="170px" />
            <p className="tagline">{t("tagline")}</p>
          </div>

          <div>
            <h6>{t("explore")}</h6>
            <ul>
              {EXPLORE_LINKS.map(({ key, href }) => (
                <li key={key}>
                  <Link href={href}>{t(`links.${key}`)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h6>{t("contact")}</h6>
            <ul>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={contact.whatsappHref} target="_blank" rel="noopener" dir="ltr">
                  <WhatsAppIcon /> {contact.whatsapp}
                </a>
              </li>
              <li>
                <a href={contact.phoneHref} dir="ltr">
                  <PhoneIcon /> {contact.phone}
                </a>
              </li>
              <li className="addr">
                <PinIcon />
                <span>
                  {t("factory")}: {contact.address}
                </span>
              </li>
              <li>
                <Link href="/contact?catalog=1">
                  {t("requestCatalog")} <ArrowIcon />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h6>{t("follow")}</h6>
            <ul>
              {SOCIAL_LINKS.map(({ name, href }) => (
                <li key={name}>
                  <a href={href}>
                    {name} <ArrowIcon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Phones get their own order, contact buttons first. CSS shows either this or ".cols". */}
        <div className="ftr-m">
          <div className="top">
            <Image src="/img/logo-light.webp" alt={t("logoAlt")} width={890} height={338} sizes="130px" />
            <div className="social">
              {SOCIAL_LINKS.map(({ name, href, Icon }) => (
                <a key={name} href={href} aria-label={name}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>
          <p className="tagline">{t("tagline")}</p>

          <Link className="btn btn-primary catalog" href="/contact?catalog=1">
            {t("requestCatalog")} <ArrowIcon />
          </Link>

          <div className="direct">
            <a href={contact.whatsappHref} target="_blank" rel="noopener">
              <b>
                <WhatsAppIcon /> WhatsApp
              </b>
              <span>
                <bdi dir="ltr">{contact.whatsapp}</bdi>
              </span>
            </a>
            <a href={contact.phoneHref}>
              <b>
                <PhoneIcon /> {t("call")}
              </b>
              <span>
                <bdi dir="ltr">{contact.phone}</bdi>
              </span>
            </a>
          </div>

          <a className="row" href={`mailto:${contact.email}`}>
            <MailIcon /> {contact.email}
          </a>
          <p className="row">
            <PinIcon />
            <span>
              {t("factory")}: {contact.address}
            </span>
          </p>

          <nav aria-label={t("explore")}>
            {EXPLORE_LINKS.map(({ key, href }) => (
              <Link key={key} href={href}>
                {t(`links.${key}`)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="base">
          <nav>
            <span>
              © {new Date().getFullYear()} Sinai Rock. {t("rights")}
            </span>
            <a href="#">{t("privacy")}</a>
          </nav>
          <BackToTop label={t("toTop")} />
        </div>
      </div>
    </footer>
  );
}
