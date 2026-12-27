"use client";

import {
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
import { ArrowIcon, ArrowLeftIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import {
  EMPTY_QUOTE,
  invalidFields,
  phoneCodeOf,
  stepOfField,
  type QuoteData,
  type QuoteField,
} from "@/lib/quote/fields";
import type { SampleStone } from "@/lib/stones";
import { DetailsStep } from "./DetailsStep";
import type { FieldTools } from "./Field";
import { ProjectStep } from "./ProjectStep";
import { QuoteSummary, type Contact } from "./QuoteSummary";
import { StonesStep } from "./StonesStep";

const STEPS = ["stones", "project", "details"] as const;

// Reads "?stone=..." from the address. It draws nothing, so the Suspense around it
// (needed by useSearchParams) does not keep the form out of the server's HTML.
function StoneFromAddress({ onRead }: { onRead: (slug: string) => void }) {
  const slug = useSearchParams().get("stone");
  useEffect(() => {
    if (slug) onRead(slug);
  }, [slug, onRead]);
  return null;
}

export function QuoteForm({
  crumbs,
  stones,
  finishes,
  contact,
}: {
  crumbs: ReactNode;
  stones: SampleStone[];
  finishes: { slug: string; name: string }[];
  contact: Contact;
}) {
  const t = useTranslations("QuotePage");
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

  const errorFor: FieldTools["errorFor"] = (field) => {
    if (!errors.includes(field)) return undefined;
    const empty = !data[field].trim();
    if (!empty && field === "phone" && phoneCode === "other") return t("errors.phoneOther");
    if (!empty && (field === "quantity" || field === "email" || field === "phone")) {
      return t(`errors.${field}`);
    }
    return t("errors.required");
  };

  const control: FieldTools["control"] = (name) => ({
    id: `q-${name}`,
    name,
    value: data[name],
    "aria-invalid": errors.includes(name as QuoteField) || undefined,
    "aria-describedby": errors.includes(name as QuoteField) ? `q-${name}-error` : undefined,
    onChange: (event) => set(name, event.target.value as never),
  });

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
            <StonesStep
              stones={stones}
              chosen={data.stones}
              samples={data.samples}
              onChosen={(slugs) => set("stones", slugs)}
              onSamples={(samples) => set("samples", samples)}
            />
          )}

          {step === 1 && <ProjectStep finishes={finishes} control={control} errorFor={errorFor} />}

          {step === 2 && (
            <DetailsStep phoneCode={phoneCode} control={control} errorFor={errorFor} />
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

        <QuoteSummary data={data} stones={stones} finishes={finishes} contact={contact} />
      </div>
    </div>
  );
}
