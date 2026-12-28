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
import { sendContactRequest } from "@/app/[locale]/contact/actions";
import { BoxFromAddress } from "@/components/samples/BoxFromAddress";
import { useSampleBox } from "@/components/samples/SampleBoxProvider";
import { ArrowIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import {
  EMPTY_CONTACT,
  invalidFields,
  phoneCodeOf,
  type ContactData,
  type ContactField,
} from "@/lib/contact/fields";
import type { SampleStone } from "@/lib/stones";
import { ContactSummary, type Contact } from "./ContactSummary";
import { DetailsSection } from "./DetailsSection";
import type { FieldTools } from "./Field";
import { ProjectSection } from "./ProjectSection";
import { StonesSection } from "./StonesSection";

// Reads "?catalog=1" and "?stone=..." from the address. It draws nothing, so the Suspense around
// it (needed by useSearchParams) does not keep the form out of the server's HTML.
function ChoicesFromAddress({ onRead }: { onRead: (catalog: boolean, stone: string | null) => void }) {
  const params = useSearchParams();
  const catalog = params.get("catalog") === "1";
  const stone = params.get("stone");
  useEffect(() => {
    if (catalog || stone) onRead(catalog, stone);
  }, [catalog, stone, onRead]);
  return null;
}

export function ContactForm({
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
  const t = useTranslations("ContactPage");
  const locale = useLocale();
  const { clear: emptyBox } = useSampleBox();
  const form = useRef<HTMLFormElement>(null);

  const [data, setData] = useState<ContactData>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactField[]>([]);
  const [problem, setProblem] = useState<"failed" | "limit" | null>(null);
  const [failedChecks, setFailedChecks] = useState(0);
  const [sent, setSent] = useState(false);
  const [sending, startSending] = useTransition();

  function set<Key extends keyof ContactData>(key: Key, value: ContactData[Key]) {
    setData((current) => ({ ...current, [key]: value }));
    // The phone number is checked against the code, so a new code or country clears its error.
    const recheck = key === "phoneCode" || key === "country";
    setErrors((current) =>
      current.filter((field) => field !== key && !(recheck && field === "phone")),
    );
    setProblem(null);
  }

  // The catalog buttons start with the catalog ticked, a link from a stone page with that stone.
  const preselect = useCallback(
    (catalog: boolean, slug: string | null) => {
      const known = stones.some((stone) => stone.slug === slug);
      setData((current) => ({
        ...current,
        catalog: catalog || current.catalog,
        stones: slug && known && !current.stones.includes(slug) ? [slug] : current.stones,
      }));
    },
    [stones],
  );

  // "Request these samples" in the sample box starts the form with those stones.
  const fillFromBox = useCallback((slugs: string[]) => {
    setData((current) => ({ ...current, stones: slugs, samples: true }));
    setProblem(null);
    setSent(false);
  }, []);
  const boxFromAddress = (
    <Suspense fallback={null}>
      <BoxFromAddress onRead={fillFromBox} />
    </Suspense>
  );

  // Scrolls only after the "sent" screen is drawn. Safari ends up at the footer when a smooth
  // scroll is still running while the page gets shorter.
  useEffect(() => {
    if (sent) window.scrollTo({ top: 0, behavior: "instant" });
  }, [sent]);

  // After a failed check, put the cursor on the first field to correct.
  useEffect(() => {
    if (failedChecks) {
      form.current?.querySelector<HTMLElement>('.fld.err [aria-invalid="true"]')?.focus();
    }
  }, [failedChecks]);

  function showErrors(fields: ContactField[]) {
    setErrors(fields);
    setFailedChecks((count) => count + 1);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const invalid = invalidFields(data, locale);
    if (invalid.length) return showErrors(invalid);

    startSending(async () => {
      try {
        const result = await sendContactRequest({
          ...data,
          phoneCode: phoneCodeOf(data, locale),
          locale,
        });
        if (result.status === "sent") {
          setSent(true);
          // The samples are on their way, so the box starts again empty.
          if (data.samples) emptyBox();
        } else if (result.status === "invalid") {
          showErrors(result.fields);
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
    "aria-invalid": errors.includes(name as ContactField) || undefined,
    "aria-describedby": errors.includes(name as ContactField) ? `q-${name}-error` : undefined,
    onChange: (event) => set(name, event.target.value as never),
  });

  return (
    <div className="wrap">
      <Suspense fallback={null}>
        <ChoicesFromAddress onRead={preselect} />
      </Suspense>
      {boxFromAddress}
      {crumbs}

      <div className="q">
        <form ref={form} onSubmit={submit} noValidate>
          <h1 className="h1">{t("title")}</h1>
          <p className="qlead">{t("lead")}</p>

          <label className="qcatalog">
            <input
              type="checkbox"
              checked={data.catalog}
              onChange={(event) => set("catalog", event.target.checked)}
            />
            <span>
              <b>{t("catalog.label")}</b>
              <small>{t("catalog.text")}</small>
            </span>
          </label>

          <DetailsSection phoneCode={phoneCode} control={control} errorFor={errorFor} />
          <ProjectSection finishes={finishes} control={control} errorFor={errorFor} />
          <StonesSection
            stones={stones}
            chosen={data.stones}
            samples={data.samples}
            onChosen={(slugs) => set("stones", slugs)}
            onSamples={(samples) => set("samples", samples)}
          />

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

          <div className="qsend">
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? t("sending") : t("send")} <ArrowIcon />
            </button>
          </div>
        </form>

        <ContactSummary data={data} stones={stones} finishes={finishes} contact={contact} />
      </div>
    </div>
  );
}
