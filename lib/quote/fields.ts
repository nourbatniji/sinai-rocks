// The quote form's fields and their checks, shared by the form (components/quote)
// and the server, which checks everything again (app/[locale]/quote/actions.ts).

export const FORMATS = ["slabs", "tiles", "blocks", "cut"] as const;
export const UNITS = ["m2", "m3", "pcs"] as const;
export const UNIT_LABELS = { m2: "m²", m3: "m³", pcs: "pcs" } as const;
export const COUNTRIES = ["eg", "sa", "ae", "jo", "it", "fr", "es", "ru", "kr", "us", "other"] as const;

// The phone code a visitor starts with, chosen by the language of the page.
export const LANGUAGE_PHONE_CODES: Record<string, (typeof COUNTRIES)[number]> = {
  en: "us",
  ar: "eg",
  es: "es",
  it: "it",
  fr: "fr",
  ko: "kr",
  ru: "ru",
};

export type QuoteData = {
  stones: string[]; // stone slugs
  samples: boolean;
  format: string;
  finish: string;
  quantity: string;
  unit: (typeof UNITS)[number];
  destination: string;
  neededBy: string;
  name: string;
  email: string;
  phone: string; // optional
  phoneCode: string; // a key of COUNTRIES; "" follows the chosen country, then the language
  company: string;
  country: string;
  notes: string;
  website: string; // hidden field that only bots fill in
};

export const EMPTY_QUOTE: QuoteData = {
  stones: [],
  samples: false,
  format: "",
  finish: "",
  quantity: "",
  unit: "m2",
  destination: "",
  neededBy: "",
  name: "",
  email: "",
  phone: "",
  phoneCode: "",
  company: "",
  country: "",
  notes: "",
  website: "",
};

// The fields each of the three steps checks before moving on.
// All of them are required except the phone number, which only has to look right if given.
export const CHECKED_FIELDS = [
  [],
  ["format", "quantity", "destination"],
  ["name", "email", "phone", "country"],
] as const;

export type QuoteField = (typeof CHECKED_FIELDS)[number][number];

export const stepOfField = (field: QuoteField) =>
  CHECKED_FIELDS.findIndex((fields) => (fields as readonly string[]).includes(field));

// Turns Arabic and Persian digits into 0-9.
export const latinDigits = (text: string) =>
  text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));

// The countries in the code list. "valid" is what a number looks like without the code.
// "trunk" is the digit dialled at home but dropped from abroad (Italy keeps its 0).
export const PHONE_CODES: Record<
  string,
  { dial: string; trunk: string; valid: RegExp; example: string }
> = {
  eg: { dial: "20", trunk: "0", valid: /^(1\d{9}|[2-9]\d{7,8})$/, example: "100 123 4567" },
  sa: { dial: "966", trunk: "0", valid: /^[1-9]\d{8}$/, example: "50 123 4567" },
  ae: { dial: "971", trunk: "0", valid: /^(5\d{8}|[2-46-9]\d{7})$/, example: "50 123 4567" },
  jo: { dial: "962", trunk: "0", valid: /^(7\d{8}|[2-6]\d{7})$/, example: "7 9012 3456" },
  it: { dial: "39", trunk: "", valid: /^(0\d{5,10}|3\d{8,9})$/, example: "312 345 6789" },
  fr: { dial: "33", trunk: "0", valid: /^[1-9]\d{8}$/, example: "6 12 34 56 78" },
  es: { dial: "34", trunk: "", valid: /^[6-9]\d{8}$/, example: "612 34 56 78" },
  // +7 is shared with Kazakhstan, whose numbers start with 6 or 7.
  ru: { dial: "7", trunk: "8", valid: /^[3-9]\d{9}$/, example: "912 345 6789" },
  kr: { dial: "82", trunk: "0", valid: /^(1\d{8,9}|[2-6]\d{7,9})$/, example: "10 1234 5678" },
  us: { dial: "1", trunk: "1", valid: /^[2-9]\d{9}$/, example: "201 555 0123" },
};

// The code in use: the one picked in the list, or else the chosen country's,
// or else the one that goes with the page's language.
export const phoneCodeOf = (data: { phoneCode: string; country: string }, locale: string) =>
  data.phoneCode || data.country || LANGUAGE_PHONE_CODES[locale] || "eg";

// The number with its country code, such as "+966501234567", or null if it does not look right.
// A number typed with "+" or "00" keeps its own code, whatever the list says.
export function toPhone(text: string, code: string): string | null {
  let number = latinDigits(text).replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (!/^\+?\d+$/.test(number)) return null;

  // A number that is already complete keeps its first digit (Russian area codes can start with 8).
  const local = (digits: string, { trunk, valid }: { trunk: string; valid: RegExp }) =>
    !valid.test(digits) && trunk && digits.startsWith(trunk) ? digits.slice(trunk.length) : digits;

  if (!number.startsWith("+")) {
    const chosen = PHONE_CODES[code];
    if (!chosen) return null; // "other" needs the full number
    const rest = local(number, chosen);
    if (chosen.valid.test(rest)) return `+${chosen.dial}${rest}`;
    if (!number.startsWith(chosen.dial)) return null;
    number = `+${number}`; // "966 50 ..." typed without the "+"
  }

  const known = Object.values(PHONE_CODES).find(({ dial }) => number.startsWith(`+${dial}`));
  if (!known) return /^\+[1-9]\d{7,14}$/.test(number) ? number : null;
  const rest = local(number.slice(known.dial.length + 1), known);
  return known.valid.test(rest) ? `+${known.dial}${rest}` : null;
}

// "650", "1,200", "12,5" or "٦٥٠" as a number; NaN for anything else.
export function toQuantity(text: string): number {
  const plain = latinDigits(text)
    .replace(/[\s٬]/g, "")
    .replace(/,(?=\d{3}(\D|$))/g, "") // thousands: 1,200
    .replace(/[,٫]/, "."); // decimals: 12,5
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : NaN;
}

function isValid(field: QuoteField, data: QuoteData, locale: string) {
  const value = data[field].trim();
  if (field === "quantity") return toQuantity(value) > 0;
  if (field === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  if (field === "phone") return value === "" || toPhone(value, phoneCodeOf(data, locale)) !== null;
  return value !== "";
}

export const invalidFields = (data: QuoteData, step: number, locale: string): QuoteField[] =>
  CHECKED_FIELDS[step].filter((field) => !isValid(field, data, locale));
