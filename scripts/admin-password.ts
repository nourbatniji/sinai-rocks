// Sets the password of the admin dashboard.
//
//   npm run admin:password
//
// Asks for a password and saves its one-way fingerprint and a new secret in .env.
// The password itself is not saved anywhere, so keep it in a password manager.
// Restart the site afterwards. Every browser that was logged in has to log in again.

import { randomBytes } from "node:crypto";
import { hashPassword } from "../lib/admin/password";
import { ask, writeEnv } from "./env-tools";

const MIN_LENGTH = 12;

function stop(message: string): never {
  console.error(`${message} Nothing was changed.`);
  process.exit(1);
}

async function main() {
  const password = await ask(
    `New password (at least ${MIN_LENGTH} characters, nothing shows while you type): `,
    true,
  );
  if (password.length < MIN_LENGTH) stop(`Too short: use at least ${MIN_LENGTH} characters.`);
  if ((await ask("The same password again: ", true)) !== password) {
    stop("The two passwords are different.");
  }

  writeEnv({
    ADMIN_PASSWORD_HASH: await hashPassword(password),
    ADMIN_SESSION_SECRET: randomBytes(32).toString("hex"),
  });
  console.log("Saved in .env. Restart the site, then log in at /admin.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
