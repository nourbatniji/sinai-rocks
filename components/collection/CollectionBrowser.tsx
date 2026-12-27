"use client";

import { Fragment, Suspense, useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CloseIcon, FilterIcon, GridIcon, ListIcon, SearchIcon } from "@/components/ui/icons";
import {
  DEFAULT_FILTERS,
  SORTS,
  filterStones,
  readFilters,
  toQuery,
  type CollectionStone,
  type Filters,
  type Sort,
} from "@/lib/collection/filters";
import { STONE_TYPES } from "@/lib/domain";

// Reads the filters from the address. It draws nothing, so the Suspense around it
// (needed by useSearchParams) does not keep the stones out of the server's HTML.
function FiltersFromAddress({ onRead }: { onRead: (filters: Filters) => void }) {
  const params = useSearchParams();
  useEffect(() => onRead(readFilters(params)), [params, onRead]);
  return null;
}

// The heading, search, filters and grid of the collection page.
// The cards are drawn on the server; this decides which to show and in what order.
export function CollectionBrowser({
  stones,
  cards,
  finishes,
}: {
  stones: CollectionStone[];
  cards: Record<string, ReactNode>;
  finishes: { slug: string; name: string }[];
}) {
  const t = useTranslations("Collection");
  const tStone = useTranslations("Stone");
  const locale = useLocale();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [panelOpen, setPanelOpen] = useState(false);

  // The address keeps the filters, so "back" from a stone page and shared links show the same list.
  function change(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    const query = toQuery(next);
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  const reset = () => change({ q: "", types: [], photosOnly: false });
  const shown = filterStones(stones, filters, locale);

  const chips = [
    ...filters.types.map((type) => ({
      key: type,
      label: tStone(`type.${type}`),
      remove: () => change({ types: filters.types.filter((item) => item !== type) }),
    })),
    ...(filters.photosOnly
      ? [{ key: "photos", label: t("chipPhotos"), remove: () => change({ photosOnly: false }) }]
      : []),
  ];

  return (
    <>
      <Suspense fallback={null}>
        <FiltersFromAddress onRead={setFilters} />
      </Suspense>

      <div className="phead">
        <h1 className="h1">{t("title")}</h1>
        <label className="search">
          <SearchIcon />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => change({ q: event.target.value })}
            placeholder={t("search")}
            aria-label={t("search")}
          />
        </label>
      </div>

      <div className="toolbar">
        <div className="fl">
          <FilterIcon />
          <span className="flabel">{t("filters")}</span>
          <button
            type="button"
            className="ftoggle"
            aria-expanded={panelOpen}
            aria-controls="facets"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            {t("filters")}
          </button>
          <button type="button" onClick={reset}>
            {t("reset")}
          </button>
        </div>
        <div className="chips">
          <span className="count" role="status">
            {t("count", { count: shown.length })}
          </span>
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="chip"
              onClick={chip.remove}
              aria-label={t("removeFilter", { name: chip.label })}
            >
              {chip.label} <CloseIcon />
            </button>
          ))}
        </div>
        <label className="sort">
          {t("sortBy")}
          <select
            value={filters.sort}
            onChange={(event) => change({ sort: event.target.value as Sort })}
          >
            {SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {t(`sort.${sort}`)}
              </option>
            ))}
          </select>
        </label>
        <div className="views">
          <button
            type="button"
            className={filters.view === "grid" ? "on" : undefined}
            aria-pressed={filters.view === "grid"}
            aria-label={t("gridView")}
            onClick={() => change({ view: "grid" })}
          >
            <GridIcon />
          </button>
          <button
            type="button"
            className={filters.view === "list" ? "on" : undefined}
            aria-pressed={filters.view === "list"}
            aria-label={t("listView")}
            onClick={() => change({ view: "list" })}
          >
            <ListIcon />
          </button>
        </div>
      </div>

      <div className="coll">
        <aside id="facets" className={panelOpen ? "open" : undefined}>
          <div className="facet">
            <h6>{t("stoneType")}</h6>
            {STONE_TYPES.map((type) => (
              <label key={type}>
                <input
                  type="checkbox"
                  checked={filters.types.includes(type)}
                  onChange={(event) =>
                    change({
                      types: STONE_TYPES.filter((item) =>
                        item === type ? event.target.checked : filters.types.includes(item),
                      ),
                    })
                  }
                />
                {tStone(`type.${type}`)}
                <em>{stones.filter((stone) => stone.type === type).length}</em>
              </label>
            ))}
          </div>
          <div className="facet">
            <h6>{t("finishes")}</h6>
            <ul className="finlist">
              {finishes.map((finish) => (
                <li key={finish.slug}>{finish.name}</li>
              ))}
            </ul>
          </div>
          <div className="facet">
            <h6>{t("photos")}</h6>
            <label>
              <input
                type="checkbox"
                checked={filters.photosOnly}
                onChange={(event) => change({ photosOnly: event.target.checked })}
              />
              {t("photosOnly")}
            </label>
          </div>
        </aside>

        <div className={filters.view === "list" ? "cgrid list" : "cgrid"}>
          {shown.map((stone) => (
            <Fragment key={stone.slug}>{cards[stone.slug]}</Fragment>
          ))}
          {shown.length === 0 && (
            <div className="empty">
              <h3 className="h3">{t("emptyTitle")}</h3>
              <p>{t("emptyText")}</p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                {t("emptyAction")}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
