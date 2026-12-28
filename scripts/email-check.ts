// Sends a test email with Resend, with the settings the site uses.
//
//   npm run email:check -- you@example.com

import fs from "node:fs";
import { isEmailReady, sendEmail } from "../lib/email";

async function main() {
  // The same files as the site, and .env.local wins.
  for (const file of [".env.local", ".env"]) if (fs.existsSync(file)) process.loadEnvFile(file);
  if (!isEmailReady()) throw new Error("RESEND_API_KEY is missing in .env (see README.md).");
  const to = process.argv[2] || process.env.EMAIL_TO;
  if (!to) throw new Error("Say where to send it: npm run email:check -- you@example.com");

  const text = "Email from the Sinai Rock website works.";
  await sendEmail({ to, subject: "Test from the Sinai Rock website", text, html: `<p>${text}</p>` });
  console.log(`Sent to ${to}. If it is not in the inbox in a minute, look in the spam folder.`);
}

main().catch((error) => {
  console.error(`The email was not sent.\n${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
