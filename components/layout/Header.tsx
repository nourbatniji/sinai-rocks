import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStoneMenu, type MenuStone } from "@/lib/stones";
import { ArrowIcon, ChevronDownIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { getContactInfo } from "@/lib/content";
import { HeaderBoxButton } from "@/components/samples/buttons";
import { LanguageMenu } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";
import { StickyHeader } from "./StickyHeader";

// "matches" lists the paths that light up the link, e.g. a stone page lights up "Collection".
const NAV_LINKS = [
  { key: "collection", href: "/collection", matches: ["/collection", "/stone"] },
  { key: "process", href: "/#process", matches: [] },
  { key: "projects", href: "/projects", matches: ["/projects", "/project"] },
  { key: "about", href: "/about", matches: ["/about"] },
] as const;

// One stone in the "Collection" menu: a small photo and the name.
function StoneMenuItem({ stone }: { stone: MenuStone }) {
  return (
    <li>
      <Link href={`/stone/${stone.slug}`}>
        <Image src={stone.image} alt="" width={16} height={16} sizes="16px" />
        {stone.name}
      </Link>
    </li>
  );
}

export async function Header() {
  const locale = await getLocale();
  const [t, stoneMenu, contact] = await Promise.all([
    getTranslations("Header"),
    getStoneMenu(locale),
    getContactInfo(locale),
  ]);

  const [collection, ...otherLinks] = NAV_LINKS;

  return (
    <StickyHeader>
      <div className="wrap">
        <Link className="logo" href="/" aria-label={t("homeLabel")}>
          <Image
            src="/img/logo-dark.webp"
            alt={t("logoAlt")}
            width={890}
            height={338}
            sizes="120px"
            loading="eager"
          />
        </Link>

        <nav className="nav" aria-label={t("mainNav")}>
          <div className="dd">
            <NavLink href={collection.href} matches={[...collection.matches]}>
              {t(`nav.${collection.key}`)} <ChevronDownIcon />
            </NavLink>
            <div className="mega">
              <div>
                <h6>{t("mega.marble")}</h6>
                <ul>
                  {stoneMenu.marble.map((stone) => (
                    <StoneMenuItem key={stone.slug} stone={stone} />
                  ))}
                </ul>
              </div>
              <div>
                <h6>{t("mega.granite")}</h6>
                <ul>
                  {stoneMenu.granite.map((stone) => (
                    <StoneMenuItem key={stone.slug} stone={stone} />
                  ))}
                </ul>
                <Link className="link" href="/collection">
                  {t("mega.allStones", { count: stoneMenu.total })} <ArrowIcon />
                </Link>
              </div>
              {stoneMenu.featured && (
                <Link className="feat" href={`/stone/${stoneMenu.featured.slug}`}>
                  <Image
                    src={stoneMenu.featured.image}
                    alt=""
                    width={180}
                    height={180}
                    sizes="240px"
                  />
                  <h6>{t("mega.stoneOfTheSeason")}</h6>
                  <p>{stoneMenu.featured.name}</p>
                </Link>
              )}
            </div>
          </div>
          {otherLinks.map((link) => (
            <NavLink key={link.key} href={link.href} matches={[...link.matches]}>
              {t(`nav.${link.key}`)}
            </NavLink>
          ))}
        </nav>

        <div className="tools">
          <LanguageMenu label={t("language")} />
          <span className="sep" />
          <HeaderBoxButton />
          <span className="sep" />
          <NavLink className="contact-a" href="/quote">
            {t("contact")} <ArrowIcon />
          </NavLink>

          <MobileMenu label={t("menu")}>
            {NAV_LINKS.map((link) => (
              <Link key={link.key} className="big" href={link.href}>
                {t(`nav.${link.key}`)}
                <ArrowIcon />
              </Link>
            ))}
            <Link className="big" href="/quote">
              {t("requestQuote")}
              <ArrowIcon />
            </Link>
            <div className="foot">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <a href={contact.whatsappHref} target="_blank" rel="noopener" dir="ltr">
                <WhatsAppIcon /> {contact.whatsapp}
              </a>
              <a href={contact.phoneHref} dir="ltr">
                <PhoneIcon /> {contact.phone}
              </a>
              <span>{contact.address}</span>
            </div>
          </MobileMenu>
        </div>
      </div>
    </StickyHeader>
  );
}
