import { expect, test } from "vitest";
import { requestEmail, type RequestForEmail } from "./email";

const small: RequestForEmail = {
  id: 7,
  locale: "ar",
  catalog: false,
  samples: false,
  stones: [],
  format: null,
  finish: null,
  quantity: null,
  unit: null,
  destination: null,
  neededBy: null,
  name: "Sara",
  email: "sara@example.com",
  phone: null,
  company: null,
  country: "sa",
  notes: null,
};

test("the subject says who asks and for what", () => {
  expect(requestEmail(small).subject).toBe("Request no. 7 from Sara, Saudi Arabia");
  expect(requestEmail({ ...small, company: "ACME", catalog: true, samples: true }).subject).toBe(
    "Request no. 7 from Sara, ACME, Saudi Arabia (premium catalog and samples)",
  );
});

test("only what was filled in is listed", () => {
  const { text } = requestEmail(small);
  expect(text).toContain("Email: sara@example.com");
  expect(text).toContain("Language: العربية");
  expect(text).not.toContain("Quantity");
  expect(requestEmail({ ...small, quantity: 1200, unit: "m2" }).text).toContain("Quantity: 1200 m²");
});

test("what a visitor types cannot change the email", () => {
  const { html, subject } = requestEmail({
    ...small,
    name: "Sara\nBcc: x@example.com",
    notes: '<img src="x" onerror="alert(1)">',
  });
  expect(subject).not.toContain("\n");
  expect(html).not.toContain("<img");
  expect(html).toContain("&lt;img src=&quot;x&quot;");
});
