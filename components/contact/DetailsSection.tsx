import { useTranslations } from "next-intl";
import { COUNTRIES, PHONE_CODES } from "@/lib/contact/fields";
import { Field, type FieldTools } from "./Field";

// Who is asking and how to reach them.
export function DetailsSection({
  phoneCode,
  control,
  errorFor,
}: FieldTools & { phoneCode: string }) {
  const t = useTranslations("ContactPage");

  return (
    <section className="qpart">
      <h2 className="h3">{t("details.title")}</h2>
      <p>{t("details.text")}</p>
      <div className="fgrid">
        <Field name="name" label={t("fields.name")} required error={errorFor("name")}>
          <input
            {...control("name")}
            autoComplete="name"
            maxLength={120}
            placeholder={t("fields.namePlaceholder")}
          />
        </Field>
        <Field name="email" label={t("fields.email")} required error={errorFor("email")}>
          <input
            {...control("email")}
            type="email"
            autoComplete="email"
            maxLength={200}
            dir="ltr"
            placeholder="name@company.com"
          />
        </Field>
        <Field name="company" label={t("fields.company")}>
          <input
            {...control("company")}
            autoComplete="organization"
            maxLength={160}
            placeholder={t("fields.companyPlaceholder")}
          />
        </Field>
        <Field
          name="country"
          label={t("fields.country")}
          required
          error={errorFor("country")}
        >
          <select {...control("country")}>
            <option value="">{t("fields.select")}</option>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {t(`countries.${country}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field name="phone" label={t("fields.phone")} error={errorFor("phone")} full>
          {/* Always left to right: the code, then the number. */}
          <div className="unit phone" dir="ltr">
            <select
              {...control("phoneCode")}
              value={phoneCode}
              aria-label={t("fields.phoneCode")}
            >
              {COUNTRIES.map((code) => (
                <option key={code} value={code}>
                  {PHONE_CODES[code] ? `+${PHONE_CODES[code].dial}` : t("countries.other")}
                </option>
              ))}
            </select>
            <input
              {...control("phone")}
              type="tel"
              autoComplete="tel"
              maxLength={30}
              placeholder={PHONE_CODES[phoneCode]?.example ?? "+44 20 7946 0958"}
            />
          </div>
        </Field>
      </div>
    </section>
  );
}
