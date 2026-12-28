import { expect, test } from "vitest";
import { toCsv } from "./csv";

const line = (...cells: (string | number | null)[]) => toCsv([cells]).slice(1, -2);

test("quotes cells with commas, quotes and new lines", () => {
  expect(line("a", 'say "hi"', "x, y", "1\n2", 5, null)).toBe('a,"say ""hi""","x, y","1\n2",5,');
});

test("a visitor's text cannot become a formula", () => {
  expect(line('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
  expect(line("+1+1", "-1", "@x")).toBe("'+1+1,'-1,'@x");
});

test("phone numbers and real numbers stay as they are", () => {
  expect(line("+201001234567", -5)).toBe("+201001234567,-5");
});

test("starts with the UTF-8 mark, for Arabic in Excel", () => {
  expect(toCsv([["سارة"]])).toBe("\uFEFFسارة\r\n");
});
