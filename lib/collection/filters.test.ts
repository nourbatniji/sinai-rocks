import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTERS,
  filterStones,
  readFilters,
  toQuery,
  type CollectionStone,
  type Filters,
} from "./filters";

const stone = (slug: string, rest: Partial<CollectionStone> = {}): CollectionStone => ({
  slug,
  name: slug,
  searchText: slug,
  type: "marble",
  hasPhoto: false,
  featuredRank: null,
  ...rest,
});

const STONES = [
  stone("sinai", { searchText: "sinai pearl لؤلؤة سيناء" }),
  stone("aswan", { type: "granite", hasPhoto: true }),
  stone("galala", { hasPhoto: true, featuredRank: 1 }),
  stone("khatmia"),
];

const slugs = (filters: Partial<Filters>) =>
  filterStones(STONES, { ...DEFAULT_FILTERS, ...filters }, "en").map(({ slug }) => slug);

describe("filterStones", () => {
  it("shows featured stones first, then those with a photo, then the collection's order", () => {
    expect(slugs({})).toEqual(["galala", "aswan", "sinai", "khatmia"]);
  });

  it("filters by type and by photo", () => {
    expect(slugs({ types: ["granite"] })).toEqual(["aswan"]);
    expect(slugs({ types: ["marble", "granite"] })).toHaveLength(4);
    expect(slugs({ photosOnly: true })).toEqual(["galala", "aswan"]);
  });

  it("searches in every language, ignoring capitals and spaces around", () => {
    expect(slugs({ q: "  PEARL " })).toEqual(["sinai"]);
    expect(slugs({ q: "سيناء" })).toEqual(["sinai"]);
    expect(slugs({ q: "nothing" })).toEqual([]);
  });

  it("sorts by name and by type", () => {
    expect(slugs({ sort: "az" })).toEqual(["aswan", "galala", "khatmia", "sinai"]);
    expect(slugs({ sort: "type" })).toEqual(["aswan", "sinai", "galala", "khatmia"]);
  });

  it("leaves the list it was given as it was", () => {
    slugs({ sort: "az" });
    expect(STONES[0].slug).toBe("sinai");
  });
});

describe("readFilters and toQuery", () => {
  const read = (query: string) => readFilters(new URLSearchParams(query));

  it("gives an empty address for the default filters", () => {
    expect(toQuery(DEFAULT_FILTERS)).toBe("");
    expect(read("")).toEqual(DEFAULT_FILTERS);
  });

  it("brings the same filters back from the address", () => {
    const filters: Filters = {
      q: "جلالة & co",
      types: ["marble", "granite"],
      photosOnly: true,
      sort: "az",
      view: "list",
    };
    expect(read(toQuery(filters))).toEqual(filters);
  });

  it("ignores values it does not know", () => {
    expect(read("type=wood,granite&sort=price&view=map&photos=yes")).toEqual({
      ...DEFAULT_FILTERS,
      types: ["granite"],
    });
  });
});
