"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { ArrowIcon, BoxIcon, CloseIcon } from "@/components/ui/icons";
import { Link, usePathname } from "@/i18n/navigation";
import type { SampleStone } from "@/lib/stones";
import { SAMPLE_BOX_MAX, parseBox, readBox, subscribeToBox, writeBox } from "./store";

const TOAST_MS = 3200;

type SampleBox = {
  // The chosen stones' slugs, oldest first.
  box: string[];
  // False until the saved box has been read in the browser.
  ready: boolean;
  open: boolean;
  // Goes up each time a stone is added, to replay the "bump" on the header count.
  added: number;
  openBox: () => void;
  toggle: (slug: string) => void;
  clear: () => void;
};

const SampleBoxContext = createContext<SampleBox | null>(null);

export function useSampleBox() {
  const value = useContext(SampleBoxContext);
  if (!value) throw new Error("useSampleBox needs SampleBoxProvider around it");
  return value;
}

// Holds the sample box for the whole site and draws its side panel and short messages.
export function SampleBoxProvider({
  stones,
  children,
}: {
  stones: SampleStone[];
  children: ReactNode;
}) {
  const t = useTranslations("SampleBox");
  const tStone = useTranslations("Stone");
  const pathname = usePathname();

  // The server does not know the box, so it renders an empty one and the browser fills it in.
  const saved = useSyncExternalStore(subscribeToBox, readBox, () => null);
  // A stone that is no longer published drops out of the box.
  const chosen = useMemo(
    () =>
      parseBox(saved ?? "[]")
        .map((slug) => stones.find((stone) => stone.slug === slug))
        .filter((stone) => stone !== undefined)
        .slice(0, SAMPLE_BOX_MAX),
    [saved, stones],
  );
  const box = useMemo(() => chosen.map((stone) => stone.slug), [chosen]);

  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const [toast, setToast] = useState({ message: "", withView: false, visible: false });
  const toastTimer = useRef<number>(undefined);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Going to another page closes the panel.
  const [seenPathname, setSeenPathname] = useState(pathname);
  if (seenPathname !== pathname) {
    setSeenPathname(pathname);
    setOpen(false);
  }

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // While the panel is open: keep the page behind it still, and let Escape close it.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      before?.focus({ preventScroll: true });
    };
  }, [open]);

  function showToast(message: string, withView = false) {
    setToast({ message, withView, visible: true });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(
      () => setToast((current) => ({ ...current, visible: false })),
      TOAST_MS,
    );
  }

  function openBox() {
    setToast((current) => ({ ...current, visible: false }));
    setOpen(true);
  }

  function remove(slug: string) {
    writeBox(box.filter((item) => item !== slug));
  }

  function toggle(slug: string) {
    const stone = stones.find((item) => item.slug === slug);
    if (!stone) return;
    if (box.includes(slug)) {
      remove(slug);
      showToast(t("removed"));
    } else if (box.length >= SAMPLE_BOX_MAX) {
      showToast(t("full", { max: SAMPLE_BOX_MAX }), true);
    } else {
      writeBox([...box, slug]);
      setAdded((count) => count + 1);
      showToast(t("added", { name: stone.name }), true);
    }
  }

  const value: SampleBox = {
    box,
    ready: saved !== null,
    open,
    added,
    openBox,
    toggle,
    clear: () => writeBox([]),
  };

  const request = (
    <>
      {t("request")} <ArrowIcon />
    </>
  );

  return (
    <SampleBoxContext.Provider value={value}>
      {children}

      <div className={open ? "box-open" : undefined}>
        <div className="scrim" onClick={() => setOpen(false)} />
        <aside className="drawer" role="dialog" aria-modal="true" aria-label={t("title")}>
          <header>
            <span className="eyebrow">
              <span className="n">
                <BoxIcon />
              </span>
              {t("title")}
            </span>
            <button
              ref={closeButton}
              type="button"
              aria-label={t("close")}
              onClick={() => setOpen(false)}
            >
              <CloseIcon />
            </button>
          </header>

          <div className="body">
            <p>{t("intro")}</p>
            <div className="slots" aria-hidden="true">
              {Array.from({ length: SAMPLE_BOX_MAX }, (_, index) => {
                const stone = chosen[index];
                return stone ? (
                  <i key={index} className="f">
                    <Image src={stone.image} alt="" fill sizes="80px" />
                  </i>
                ) : (
                  <i key={index} />
                );
              })}
            </div>
            {chosen.length ? (
              <ul>
                {chosen.map((stone) => (
                  <li key={stone.slug}>
                    <Image src={stone.image} alt="" width={64} height={64} sizes="64px" />
                    <div>
                      <b className="h3">{stone.name}</b>
                      <small>
                        {tStone(`type.${stone.type}`)} · {t("size")}
                      </small>
                    </div>
                    <button
                      type="button"
                      aria-label={t("removeStone", { name: stone.name })}
                      onClick={() => remove(stone.slug)}
                    >
                      {t("remove")}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("empty", { max: SAMPLE_BOX_MAX })}</p>
            )}
          </div>

          <footer>
            {chosen.length ? (
              // The quote form reads "from=box" and starts with these stones.
              <Link
                className="btn btn-primary"
                href="/quote?from=box"
                onClick={() => setOpen(false)}
              >
                {request}
              </Link>
            ) : (
              <button type="button" className="btn btn-primary" disabled>
                {request}
              </button>
            )}
            <p className="note">{t("note")}</p>
          </footer>
        </aside>
      </div>

      <div className={toast.visible ? "toast on" : "toast"} role="status">
        {toast.message && <span>{toast.message}</span>}
        {toast.withView && (
          <button type="button" onClick={openBox}>
            {t("view")}
          </button>
        )}
      </div>
    </SampleBoxContext.Provider>
  );
}
