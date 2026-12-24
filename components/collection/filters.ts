// The collection page's filtering, sorting and address (URL) format.

export type StoneType = "marble" | "granite";
export const STONE_TYPES: StoneType[] = ["marble", "granite"];

export const SORTS = ["featured", "az", "type"] as const;
export type Sort = (typeof SORTS)[number];

export type Filters = {
  q: string;
  types: StoneType[];
  photosOnly: boolean;
  sort: Sort;
  view: "grid" | "list";
};

export const DEFAULT_FILTERS: Filters = {
  q: "",
  types: [],
  photosOnly: false,
  sort: "featured",
  view: "grid",
};

// What the browser needs to know about a stone to filter and sort it.
export type CollectionStone = {
  slug: string;
  name: string;
  // The name in every language, lower case, so a search works in any of them.
  searchText: string;
  type: StoneType;
  hasPhoto: boolean;
  featuredRank: number | null;
};

export function readFilters(params: { get(name: string): string | null }): Filters {
  const types = (params.get("type") ?? "").split(",");
  const sort = SORTS.find((item) => item === params.get("sort"));

  return {
    q: params.get("q") ?? "",
    types: STONE_TYPES.filter((type) => types.includes(type)),
    photosOnly: params.get("photos") === "1",
    sort: sort ?? DEFAULT_FILTERS.sort,
    view: params.get("view") === "list" ? "list" : "grid",
  };
}

// Only what differs from the defaults goes into the address.
export function toQuery(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.types.length) params.set("type", filters.types.join(","));
  if (filters.photosOnly) params.set("photos", "1");
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set("sort", filters.sort);
  if (filters.view === "list") params.set("view", "list");
  return params.toString();
}

// "stones" arrive in the collection's own order, which every sort keeps for ties.
export function filterStones(
  stones: CollectionStone[],
  filters: Filters,
  locale: string,
): CollectionStone[] {
  const q = filters.q.trim().toLowerCase();
  const found = stones.filter(
    (stone) =>
      (!q || stone.searchText.includes(q)) &&
      (!filters.types.length || filters.types.includes(stone.type)) &&
      (!filters.photosOnly || stone.hasPhoto),
  );

  return found.sort((a, b) => {
    if (filters.sort === "az") return a.name.localeCompare(b.name, locale);
    if (filters.sort === "type") return a.type.localeCompare(b.type);
    return (
      Number(b.hasPhoto) - Number(a.hasPhoto) ||
      (a.featuredRank ?? 99) - (b.featuredRank ?? 99)
    );
  });
}
