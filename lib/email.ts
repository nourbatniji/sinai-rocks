// Sends email with Resend (https://resend.com). Server only.
// RESEND_API_KEY and EMAIL_FROM come from the environment settings: see "Email" in README.md.

export const isEmailReady = () => Boolean(process.env.RESEND_API_KEY);

// Resend's own test sender. It only delivers to the address the Resend account belongs to.
const TEST_SENDER = "Sinai Rock website <onboarding@resend.dev>";
const TIMEOUT_MS = 10_000;

export type Email = { subject: string; text: string; html: string };

export async function sendEmail({ to, replyTo, ...email }: Email & { to: string; replyTo?: string }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...email,
      from: process.env.EMAIL_FROM || TEST_SENDER,
      to,
      reply_to: replyTo,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Resend refused the email (${response.status}): ${await response.text()}`);
  }
}
