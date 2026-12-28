import Image from "next/image";
import { useTranslations } from "next-intl";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { UNIT_LABELS, type ContactData } from "@/lib/contact/fields";
import type { SampleStone } from "@/lib/stones";

export type Contact = {
  email: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
};

// The box beside the form: what was chosen so far, and how to talk to us instead.
export function ContactSummary({
  data,
  stones,
  finishes,
  contact,
}: {
  data: ContactData;
  stones: SampleStone[];
  finishes: { slug: string; name: string }[];
  contact: Contact;
}) {
  const t = useTranslations("ContactPage");
  const tStone = useTranslations("Stone");
  const tFormat = useTranslations("StonePage.formats");
  const chosen = stones.filter((stone) => data.stones.includes(stone.slug));
  const finishName = finishes.find((finish) => finish.slug === data.finish)?.name;

  return (
    <aside className="sum">
      <h6>{t("summary.title")}</h6>
      {chosen.length ? (
        <ul>
          {chosen.map((stone) => (
            <li key={stone.slug}>
              <Image src={stone.image} alt="" width={40} height={40} sizes="40px" />
              <div>
                {stone.name}
                <small>
                  {tStone(`type.${stone.type}`)}
                  {data.samples && ` · ${t("summary.sample")}`}
                </small>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-s">{t("summary.empty")}</p>
      )}
      <dl>
        <dt>{t("summary.catalog")}</dt>
        <dd>{data.catalog ? t("summary.yes") : "—"}</dd>
        <dt>{t("fields.format")}</dt>
        <dd>{data.format ? tFormat(data.format) : "—"}</dd>
        <dt>{t("fields.finish")}</dt>
        <dd>{finishName ?? "—"}</dd>
        <dt>{t("summary.quantity")}</dt>
        <dd>{data.quantity ? `${data.quantity} ${UNIT_LABELS[data.unit]}` : "—"}</dd>
        <dt>{t("summary.destination")}</dt>
        <dd>{data.destination || "—"}</dd>
      </dl>
      <div className="help">
        {t("summary.talk")}
        <br />
        <a href={contact.whatsappHref} target="_blank" rel="noopener" dir="ltr">
          <WhatsAppIcon /> {contact.whatsapp}
        </a>
        <br />
        <a href={contact.phoneHref} dir="ltr">
          <PhoneIcon /> {contact.phone}
        </a>
        <br />
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </div>
    </aside>
  );
}
