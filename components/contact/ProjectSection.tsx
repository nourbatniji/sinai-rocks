import { useTranslations } from "next-intl";
import { FORMATS, UNITS, UNIT_LABELS } from "@/lib/contact/fields";
import { Field, type FieldTools } from "./Field";

// The format, finish, quantity and destination. All of it is optional.
export function ProjectSection({
  finishes,
  control,
  errorFor,
}: FieldTools & { finishes: { slug: string; name: string }[] }) {
  const t = useTranslations("ContactPage");
  const tFormat = useTranslations("StonePage.formats");

  return (
    <section className="qpart">
      <h2 className="h3">{t("project.title")}</h2>
      <p>{t("project.text")}</p>
      <div className="fgrid">
        <Field name="format" label={t("fields.format")}>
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
        <Field name="quantity" label={t("fields.quantity")} error={errorFor("quantity")}>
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
        <Field name="destination" label={t("fields.destination")}>
          <input
            {...control("destination")}
            maxLength={200}
            placeholder={t("fields.destinationPlaceholder")}
          />
        </Field>
        <Field name="neededBy" label={t("fields.neededBy")} full>
          <input
            {...control("neededBy")}
            maxLength={100}
            placeholder={t("fields.neededByPlaceholder")}
          />
        </Field>
        <Field name="notes" label={t("fields.notes")} full>
          <textarea
            {...control("notes")}
            maxLength={3000}
            placeholder={t("fields.notesPlaceholder")}
          />
        </Field>
      </div>
    </section>
  );
}
