import { describe, expect, it, test } from "vitest";
import { errorsOf, freeSlug, optionalTranslated, place, readRows, readTexts, toId, toSlug, translated } from "./forms";

const formOf = (values: Record<string, string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
};

test("toSlug makes an address from a name", () => {
  expect(toSlug("Galala Beige")).toBe("galala-beige");
  expect(toSlug("  Sunny Ménia (light)! ")).toBe("sunny-menia-light");
  expect(toSlug("جلالة")).toBe("");
});

test("freeSlug adds a number to a slug that is taken", () => {
  expect(freeSlug("honed", ["polished"])).toBe("honed");
  expect(freeSlug("honed", ["honed", "honed-2"])).toBe("honed-3");
});

test("toId accepts only whole numbers from 1", () => {
  expect(toId("12")).toBe(12);
  for (const text of ["", "0", "-1", "1.5", "1e3", "abc", "99999999999"]) expect(toId(text)).toBeNull();
});

describe("translated texts", () => {
  it("keeps the languages that are written, without spaces around", () => {
    const texts = readTexts(formOf({ "name.en": " Honed ", "name.ar": "مط", "name.fr": "  " }), "name");
    expect(translated(80).parse(texts)).toEqual({ en: "Honed", ar: "مط" });
  });

  it("needs English, and says so at the English field", () => {
    const result = translated(80).safeParse(readTexts(formOf({ "name.ar": "مط" }), "name"));
    expect(errorsOf(result.error!)).toEqual({ en: "Write the English text." });
  });

  it("names the language that is too long", () => {
    const result = translated(5).safeParse(readTexts(formOf({ "n.en": "Honed", "n.fr": "Adouci" }), "n"));
    expect(Object.keys(errorsOf(result.error!))).toEqual(["fr"]);
  });

  it("an optional text is empty everywhere, or has English", () => {
    const check = optionalTranslated(80);
    expect(check.parse(readTexts(formOf({}), "note"))).toBeNull();
    expect(check.parse(readTexts(formOf({ "note.en": "A" }), "note"))).toEqual({ en: "A" });
    expect(check.safeParse(readTexts(formOf({ "note.ar": "أ" }), "note")).success).toBe(false);
  });
});

test("readRows reads as many rows as the form says, and never more than 30", () => {
  const rows = readRows(formOf({ "c.count": "2", "c.0.en": "A", "c.1.en": "B", "c.2.en": "C" }), "c");
  expect(rows.map((row) => row.en)).toEqual(["A", "B"]);
  expect(readRows(formOf({ "c.count": "9999999" }), "c")).toHaveLength(30);
  expect(readRows(formOf({}), "c")).toEqual([]);
});

test("an empty place means the end of the list", () => {
  expect(place.parse("3")).toBe(3);
  expect(place.parse("")).toBe(Number.MAX_SAFE_INTEGER);
  expect(place.safeParse("first").success).toBe(false);
});
