import { describe, expect, it } from "vitest";
import { pickText, withEnglishFallback } from "./translations";

describe("pickText", () => {
  it("gives the text of the language", () => {
    expect(pickText({ en: "Marble", ar: "رخام" }, "ar")).toBe("رخام");
  });

  it("uses English when the language has no text yet", () => {
    expect(pickText({ en: "Marble" }, "ar")).toBe("Marble");
    expect(pickText({ en: "Marble", ar: "" }, "ar")).toBe("Marble");
  });

  it("gives an empty text when there is nothing", () => {
    expect(pickText(null, "en")).toBe("");
    expect(pickText(undefined, "en")).toBe("");
    expect(pickText({}, "en")).toBe("");
  });
});

describe("withEnglishFallback", () => {
  const english = { title: "Quote", steps: { stones: "Stones", project: "Project" } };

  it("fills only the texts that are missing, at every level", () => {
    expect(withEnglishFallback(english, { steps: { stones: "الأحجار" } })).toEqual({
      title: "Quote",
      steps: { stones: "الأحجار", project: "Project" },
    });
  });

  it("leaves the English texts as they were", () => {
    withEnglishFallback(english, { title: "عرض سعر", steps: { stones: "الأحجار" } });
    expect(english).toEqual({ title: "Quote", steps: { stones: "Stones", project: "Project" } });
  });
});
