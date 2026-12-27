import { useTranslations } from "next-intl";
import { FORMATS, UNITS, UNIT_LABELS } from "@/lib/quote/fields";
import { Field, type FieldTools } from "./Field";

// Step 2: the format, finish, quantity and destination.
export function ProjectStep({
  finishes,
  control,
  errorFor,
}: FieldTools & { finishes: { slug: string; name: string }[] }) {
  const t = useTranslations("QuotePage");
  const tFormat = useTranslations("StonePage.formats");

  return (
    <div className="qpane on">
      <h2 className="h3">{t("project.title")}</h2>
      <p>{t("project.text")}</p>
      <div className="fgrid">
        <Field name="format" label={t("fields.format")} required error={errorFor("format")}>
          <select {...control("format")}>
            <option value="">{t("fields.select")}</option>
            {FORMATS.map((format) => (
              <option key={format} value={format}>
                {tFormat(format)}
              </option>
            ))}
          </select>
        </Field>
        <Field name="finish" label={t("fields.finish")}>
          <select {...control("finish")}>
            <option value="">{t("fields.select")}</option>
            {finishes.map((finish) => (
              <option key={finish.slug} value={finish.slug}>
                {finish.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          name="quantity"
          label={t("fields.quantity")}
          required
          error={errorFor("quantity")}
        >
          <div className="unit">
            <input
              {...control("quantity")}
              inputMode="decimal"
              maxLength={30}
              placeholder={t("fields.quantityPlaceholder")}
            />
            <select {...control("unit")} id="q-unit" aria-label={t("fields.unit")}>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {UNIT_LABELS[unit]}
                </option>
              ))}
            </select>
          </div>
        </Field>
        <Field
          name="destination"
          label={t("fields.destination")}
          required
          error={errorFor("destination")}
        >
          <input
            {...control("destination")}
            maxLength={200}
            placeholder={t("fields.destinationPlaceholder")}
          />
        </Field>
        <Field name="neededBy" label={t("fields.neededBy")}>
          <input
            {...control("neededBy")}
            maxLength={100}
            placeholder={t("fields.neededByPlaceholder")}
          />
        </Field>
      </div>
    </div>
  );
}
