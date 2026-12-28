// A table as a CSV file that Excel, Numbers and Google Sheets open.

// Spreadsheets run a cell that starts with one of these as a formula. Visitors write these
// texts, so an apostrophe in front makes it plain text. Phone numbers (+20...) are harmless.
const FORMULA = /^[=+\-@\t\r]/;
const PHONE = /^\+\d+$/;

function cell(value: string | number | null) {
  let text = String(value ?? "");
  if (typeof value === "string" && FORMULA.test(text) && !PHONE.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: (string | number | null)[][]) {
  // The first character tells Excel that the file is UTF-8, so Arabic shows correctly.
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
