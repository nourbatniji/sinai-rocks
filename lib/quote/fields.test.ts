import { describe, expect, it, test } from "vitest";
import {
  COUNTRIES,
  EMPTY_QUOTE,
  PHONE_CODES,
  invalidFields,
  latinDigits,
  phoneCodeOf,
  stepOfField,
  toPhone,
  toQuantity,
} from "./fields";

test("latinDigits turns Arabic and Persian digits into 0-9", () => {
  expect(latinDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  expect(latinDigits("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
  expect(latinDigits("Block ٣")).toBe("Block 3");
});

describe("toQuantity", () => {
  it.each([
    ["650", 650],
    ["12.5", 12.5],
    ["12,5", 12.5],
    ["1,200", 1200],
    ["1,234,567", 1234567],
    ["1,200.5", 1200.5],
    ["1 200", 1200],
    ["٦٥٠", 650],
    ["١٬٢٠٠٫٥", 1200.5],
  ])("reads %s as %d", (text, number) => {
    expect(toQuantity(text)).toBe(number);
  });

  it.each(["", "abc", "-5", "12 m2", "1.2.3"])("refuses %j", (text) => {
    expect(toQuantity(text)).toBeNaN();
  });
});

describe("toPhone", () => {
  it.each(Object.entries(PHONE_CODES))("accepts the example shown for %s", (code, { dial, example }) => {
    expect(toPhone(example, code)).toBe(`+${dial}${example.replace(/\s/g, "")}`);
  });

  it.each([
    ["without the first 0", "50 123 4567", "sa", "+966501234567"],
    ["with the first 0", "050 123 4567", "sa", "+966501234567"],
    ["with the country code but no +", "966501234567", "sa", "+966501234567"],
    ["with + and the first 0", "+966 050 123 4567", "sa", "+966501234567"],
    ["with 00", "00966501234567", "sa", "+966501234567"],
    ["in Arabic digits", "٠٥٠١٢٣٤٥٦٧", "sa", "+966501234567"],
    ["with brackets and dashes", "(201) 555-0123", "us", "+12015550123"],
    ["an Italian landline, which keeps its 0", "06 1234 5678", "it", "+390612345678"],
    ["a Russian number dialled with 8", "8 912 345 67 89", "ru", "+79123456789"],
  ])("accepts a number %s", (_, text, code, phone) => {
    expect(toPhone(text, code)).toBe(phone);
  });

  it("keeps a typed code, whatever the list says", () => {
    expect(toPhone("+20 100 123 4567", "sa")).toBe("+201001234567");
  });

  it("accepts countries outside the list only with their code", () => {
    expect(toPhone("+44 20 7946 0958", "other")).toBe("+442079460958");
    expect(toPhone("020 7946 0958", "other")).toBeNull();
  });

  it.each(["", "123", "call me", "05012345678901", "+966 12"])("refuses %j", (text) => {
    expect(toPhone(text, "sa")).toBeNull();
  });
});

test("every country except 'other' has a phone code", () => {
  expect(Object.keys(PHONE_CODES).sort()).toEqual(COUNTRIES.filter((c) => c !== "other").sort());
});

test("phoneCodeOf uses the picked code, then the country, then the language", () => {
  expect(phoneCodeOf({ phoneCode: "it", country: "sa" }, "fr")).toBe("it");
  expect(phoneCodeOf({ phoneCode: "", country: "sa" }, "fr")).toBe("sa");
  expect(phoneCodeOf({ phoneCode: "", country: "" }, "fr")).toBe("fr");
  expect(phoneCodeOf({ phoneCode: "", country: "" }, "xx")).toBe("eg");
});

describe("invalidFields", () => {
  const filled = {
    ...EMPTY_QUOTE,
    format: "slabs",
    quantity: "650",
    destination: "Jeddah",
    name: "Sara",
    email: "sara@example.com",
    country: "sa",
  };

  it("lists the empty required fields of a step", () => {
    expect(invalidFields(EMPTY_QUOTE, 0, "en")).toEqual([]);
    expect(invalidFields(EMPTY_QUOTE, 1, "en")).toEqual(["format", "quantity", "destination"]);
    expect(invalidFields(EMPTY_QUOTE, 2, "en")).toEqual(["name", "email", "country"]);
  });

  it("accepts a filled form, with or without a phone number", () => {
    expect(invalidFields(filled, 1, "en")).toEqual([]);
    expect(invalidFields(filled, 2, "en")).toEqual([]);
    expect(invalidFields({ ...filled, phone: "0501234567" }, 2, "en")).toEqual([]);
  });

  it("refuses a zero quantity, a bad email and a bad phone number", () => {
    expect(invalidFields({ ...filled, quantity: "0" }, 1, "en")).toEqual(["quantity"]);
    expect(invalidFields({ ...filled, email: "sara@", phone: "12" }, 2, "en")).toEqual(["email", "phone"]);
  });
});

test("stepOfField finds the step a field is on", () => {
  expect(stepOfField("quantity")).toBe(1);
  expect(stepOfField("phone")).toBe(2);
});
