"use client";

import Image from "next/image";
import {
  Fragment,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { sendQuoteRequest } from "@/app/[locale]/quote/actions";
import { BoxFromAddress } from "@/components/samples/BoxFromAddress";
import { useSampleBox } from "@/components/samples/SampleBoxProvider";
import {
  ArrowIcon,
  ArrowLeftIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import {
  COUNTRIES,
  EMPTY_QUOTE,
  FORMATS,
  PHONE_CODES,
  UNITS,
  UNIT_LABELS,
  invalidFields,
  phoneCodeOf,
  stepOfField,
  type QuoteData,
  type QuoteField,
} from "./fields";

const STEPS = ["stones", "project", "details"] as const;

type Stone = { slug: string; name: string; type: "marble" | "granite"; image: string };

type Contact = {
  email: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
};

// Reads "?stone=..." from the address. It draws nothing, so the Suspense around it
// (needed by useSearchParams) does not keep the form out of the server's HTML.
function StoneFromAddress({ onRead }: { onRead: (slug: string) => void }) {
  const slug = useSearchParams().get("stone");
  useEffect(() => {
    if (slug) onRead(slug);
  }, [slug, onRead]);
  return null;
}

function Field({
  name,
  label,
  required,
  error,
  full,
  children,
}: {
  name: keyof QuoteData;
  label: string;
  required?: boolean;
  error?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={["fld", full && "full", error && "err"].filter(Boolean).join(" ")}>
      <label htmlFor={`q-${name}`}>
        {label}
        {required && <sup> *</sup>}
      </label>
      {children}
      {error && (
        <span className="em" id={`q-${name}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

export function QuoteForm({
  crumbs,
  stones,
  finishes,
  contact,
}: {
  crumbs: ReactNode;
  stones: Stone[];
  finishes: { slug: string; name: string }[];
  contact: Contact;
}) {
  const t = useTranslations("QuotePage");
  const tStone = useTranslations("Stone");
  const tFormat = useTranslations("StonePage.formats");
  const locale = useLocale();
  const { clear: emptyBox } = useSampleBox();
  const form = useRef<HTMLFormElement>(null);

  const [step, setStep] = useState(0);
  const [data, setData] = useState<QuoteData>(EMPTY_QUOTE);
  const [errors, setErrors] = useState<QuoteField[]>([]);
  const [problem, setProblem] = useState<"failed" | "limit" | null>(null);
  const [failedChecks, setFailedChecks] = useState(0);
  const [sent, setSent] = useState(false);
  const [sending, startSending] = useTransition();

  function set<Key extends keyof QuoteData>(key: Key, value: QuoteData[Key]) {
    setData((current) => ({ ...current, [key]: value }));
    // The phone number is checked against the code, so a new code or country clears its error.
    const recheck = key === "phoneCode" || key === "country";
    setErrors((current) =>
      current.filter((field) => field !== key && !(recheck && field === "phone")),
    );
    setProblem(null);
  }

  // Where to scroll once the next step, or the "sent" screen, is on the page.
  const scrollTarget = useRef<number | null>(null);

  // A link from a stone page starts with that stone ticked.
  const preselect = useCallback(
    (slug: string) => {
      if (!stones.some((stone) => stone.slug === slug)) return;
      setData((current) =>
        current.stones.includes(slug) ? current : { ...current, stones: [slug] },
      );
    },
    [stones],
  );

  // "Request these samples" in the sample box starts the form with those stones.
  const fillFromBox = useCallback((slugs: string[]) => {
    setData((current) => ({ ...current, stones: slugs, samples: true }));
    setErrors([]);
    setProblem(null);
    setSent(false);
    setStep(0);
  }, []);
  const boxFromAddress = (
    <Suspense fallback={null}>
      <BoxFromAddress onRead={fillFromBox} />
    </Suspense>
  );

  // Scrolls only after the new screen is drawn. Safari ends up at the footer when a smooth
  // scroll is still running while the page gets shorter.
  useEffect(() => {
    if (scrollTarget.current === null) return;
    window.scrollTo({ top: scrollTarget.current, behavior: "instant" });
    scrollTarget.current = null;
  }, [step, sent]);

  // After a failed check, put the cursor on the first field to correct.
  useEffect(() => {
    if (failedChecks) {
      form.current?.querySelector<HTMLElement>('.fld.err [aria-invalid="true"]')?.focus();
    }
  }, [failedChecks]);

  function show(next: number) {
    scrollTarget.current = Math.min(window.scrollY, 200);
    setStep(next);
  }

  function showErrors(at: number, fields: QuoteField[]) {
    scrollTarget.current = null; // the field to correct decides where the page goes
    setStep(at);
    setErrors(fields);
    setFailedChecks((count) => count + 1);
  }

  // Moves to a step, stopping at the first one before it that is not filled in.
  function goTo(target: number) {
    for (let at = step; at < target; at++) {
      const invalid = invalidFields(data, at, locale);
      if (invalid.length) return showErrors(at, invalid);
    }
    show(target);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (step < STEPS.length - 1) return goTo(step + 1);

    for (let at = 0; at < STEPS.length; at++) {
      const invalid = invalidFields(data, at, locale);
      if (invalid.length) return showErrors(at, invalid);
    }

    startSending(async () => {
      try {
        const result = await sendQuoteRequest({ ...data, phoneCode: phoneCodeOf(data, locale), locale });
        if (result.status === "sent") {
          scrollTarget.current = 0;
          setSent(true);
          // The samples are on their way, so the box starts again empty.
          if (data.samples) emptyBox();
        } else if (result.status === "invalid") {
          showErrors(stepOfField(result.fields[0]), result.fields);
        } else {
          setProblem(result.status);
        }
      } catch {
        setProblem("failed");
      }
    });
  }

  if (sent) {
    return (
      <>
        <div className="sky-band">
          <div className="wrap">
            <div className="done-box">
              <h1 className="h1">{t("done.title")}</h1>
              <p>{t("done.text", { name: data.name.trim(), email: data.email.trim() })}</p>
              <Link className="btn btn-ghost" href="/collection">
                {t("done.back")} <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
        <div className="patband" />
        {boxFromAddress}
      </>
    );
  }

  const phoneCode = phoneCodeOf(data, locale);

  const errorFor = (field: QuoteField) => {
    if (!errors.includes(field)) return undefined;
    const empty = !data[field].trim();
    if (!empty && field === "phone" && phoneCode === "other") return t("errors.phoneOther");
    if (!empty && (field === "quantity" || field === "email" || field === "phone")) {
      return t(`errors.${field}`);
    }
    return t("errors.required");
  };

  // The attributes every text box, list and text area shares.
  const control = (name: Exclude<keyof QuoteData, "stones" | "samples">) => ({
    id: `q-${name}`,
    name,
    value: data[name],
    "aria-invalid": errors.includes(name as QuoteField) || undefined,
    "aria-describedby": errors.includes(name as QuoteField) ? `q-${name}-error` : undefined,
    onChange: (event: { target: { value: string } }) => set(name, event.target.value as never),
  });

  const chosen = stones.filter((stone) => data.stones.includes(stone.slug));
  const finishName = finishes.find((finish) => finish.slug === data.finish)?.name;

  return (
    <div className="wrap">
      <Suspense fallback={null}>
        <StoneFromAddress onRead={preselect} />
      </Suspense>
      {boxFromAddress}
      {crumbs}

      <div className="q">
        <form ref={form} onSubmit={submit} noValidate>
          <h1 className="h1" style={{ margin: "12px 0 36px" }}>
            {t("title")}
          </h1>

          <div className="steps">
            {STEPS.map((key, index) => (
              <button
                key={key}
                type="button"
                className={index === step ? "on" : index < step ? "done" : undefined}
                aria-current={index === step ? "step" : undefined}
                onClick={() => goTo(index)}
              >
                <i>{index < step ? "✓" : index + 1}</i>
                <span>{t(`steps.${key}`)}</span>
              </button>
            ))}
          </div>

          {step === 0 && (
            <div className="qpane on">
              <h2 className="h3">{t("stones.title")}</h2>
              <p>{t("stones.text")}</p>
              {(["marble", "granite"] as const).map((type) => (
                <Fragment key={type}>
                  <h6 className="pickh">{tStone(`type.${type}`)}</h6>
                  <div className="pick">
                    {stones
                      .filter((stone) => stone.type === type)
                      .map((stone) => (
                        <label key={stone.slug}>
                          <input
                            type="checkbox"
                            checked={data.stones.includes(stone.slug)}
                            onChange={(event) =>
                              set(
                                "stones",
                                event.target.checked
                                  ? [...data.stones, stone.slug]
                                  : data.stones.filter((slug) => slug !== stone.slug),
                              )
                            }
                          />
                          <Image src={stone.image} alt="" width={44} height={44} sizes="44px" />
                          <div>
                            <b>{stone.name}</b>
                            <small>{tStone(`type.${stone.type}`)}</small>
                          </div>
                        </label>
                      ))}
                  </div>
                </Fragment>
              ))}
              <label className="qcheck">
                <input
                  type="checkbox"
                  checked={data.samples}
                  onChange={(event) => set("samples", event.target.checked)}
                />
                {t("stones.samples")}
              </label>
            </div>
          )}

          {step === 1 && (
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
          )}

          {step === 2 && (
            <div className="qpane on">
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
                <Field name="notes" label={t("fields.notes")} full>
                  <textarea
                    {...control("notes")}
                    maxLength={3000}
                    placeholder={t("fields.notesPlaceholder")}
                  />
                </Field>
              </div>
            </div>
          )}

          <input
            className="hp"
            {...control("website")}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          {problem && (
            <p className="qerror" role="alert">
              {t(problem)}
            </p>
          )}

          <div className="qnav">
            <button
              type="button"
              className="back"
              style={step ? undefined : { visibility: "hidden" }}
              onClick={() => show(step - 1)}
            >
              <ArrowLeftIcon /> {t("back")}
            </button>
            <span className="meta">{t("step", { current: step + 1, total: STEPS.length })}</span>
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? t("sending") : step < STEPS.length - 1 ? t("continue") : t("send")}{" "}
              <ArrowIcon />
            </button>
          </div>
        </form>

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
      </div>
    </div>
  );
}
