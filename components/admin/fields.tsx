"use client";

import type { ReactNode } from "react";
import { languageNames } from "@/i18n/languages";
import { routing } from "@/i18n/routing";
import type { Texts } from "@/lib/admin/forms";
import type { Locale } from "@/lib/domain";
import { useErrors } from "./AdminForm";

// A label, its field, a hint and what to correct.
function Field({
  name,
  label,
  hint,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  const error = useErrors()[name];
  return (
    <div className="admin-field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? (
        <p className="admin-error" id={`${name}-note`}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="admin-hint" id={`${name}-note`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

// The attributes that tie a field to its label, its hint and its error.
function useControl(name: string, hint?: string) {
  const invalid = name in useErrors();
  return {
    id: name,
    name,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid || hint ? `${name}-note` : undefined,
  };
}

export function TextField({
  name,
  label,
  hint,
  value = "",
  long = false,
  ...input
}: {
  name: string;
  label: string;
  hint?: string;
  value?: string;
  long?: boolean; // several lines
  type?: string;
  inputMode?: "numeric" | "tel" | "email";
  autoComplete?: string;
  required?: boolean;
  dir?: "ltr" | "rtl";
  lang?: string;
}) {
  const control = useControl(name, hint);
  return (
    <Field name={name} label={label} hint={hint}>
      {long ? (
        <textarea {...control} defaultValue={value} rows={4} dir={input.dir} lang={input.lang} />
      ) : (
        <input type="text" autoComplete="off" {...control} {...input} defaultValue={value} />
      )}
    </Field>
  );
}

const MAIN_LANGUAGES: Locale[] = ["en", "ar"];
const OTHER_LANGUAGES = routing.locales.filter((locale) => !MAIN_LANGUAGES.includes(locale));

// One text in every language. English and Arabic are always open, the others on demand.
export function TranslatedField({
  name,
  label,
  hint,
  value,
  long,
}: {
  name: string;
  label: string;
  hint?: string;
  value?: Texts | null;
  long?: boolean;
}) {
  const errors = useErrors();
  const filled = OTHER_LANGUAGES.filter((locale) => value?.[locale]).length;

  const field = (locale: Locale) => (
    <TextField
      key={locale}
      name={`${name}.${locale}`}
      label={languageNames[locale]}
      value={value?.[locale]}
      long={long}
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
    />
  );

  return (
    <fieldset className="admin-texts">
      <legend>{label}</legend>
      {hint && <p className="admin-hint">{hint}</p>}
      <div className="admin-pair">{MAIN_LANGUAGES.map(field)}</div>
      <details open={OTHER_LANGUAGES.some((locale) => `${name}.${locale}` in errors) || undefined}>
        <summary>
          Other languages ({filled} of {OTHER_LANGUAGES.length} written)
        </summary>
        <div className="admin-pair">{OTHER_LANGUAGES.map(field)}</div>
      </details>
    </fieldset>
  );
}

export function SelectField({
  name,
  label,
  hint,
  value,
  options,
}: {
  name: string;
  label: string;
  hint?: string;
  value?: string;
  options: { value: string; label: string }[];
}) {
  const control = useControl(name, hint);
  return (
    <Field name={name} label={label} hint={hint}>
      <select {...control} defaultValue={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// Several boxes to tick, sent under one name.
export function CheckboxGroup({
  name,
  label,
  values,
  options,
}: {
  name: string;
  label: string;
  values: string[];
  options: { value: string; label: string }[];
}) {
  const error = useErrors()[name];
  return (
    <fieldset className="admin-texts" aria-describedby={error ? `${name}-note` : undefined}>
      <legend>{label}</legend>
      <div className="admin-checks">
        {options.map((option, i) => (
          <label key={option.value}>
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={values.includes(option.value)}
              aria-invalid={(error && i === 0) || undefined}
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p className="admin-error" id={`${name}-note`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export const STATUS_OPTIONS = [
  { value: "PUBLISHED", label: "Published: visitors see it" },
  { value: "DRAFT", label: "Hidden: only you see it, here" },
];

// The address of an item on the website. It is chosen once: links and photos depend on it.
export function SlugField({
  path,
  example,
  slug,
}: {
  path: string;
  example: string;
  slug?: string;
}) {
  if (slug) {
    return (
      <div className="admin-field">
        <span className="admin-label">Address on the website</span>
        <p className="admin-fixed">
          {path}
          {slug}
        </p>
      </div>
    );
  }
  return (
    <TextField
      name="slug"
      label="Address on the website"
      hint={`Leave it empty to make it from the English name, such as ${path}${example}. It cannot be changed later.`}
      dir="ltr"
    />
  );
}
