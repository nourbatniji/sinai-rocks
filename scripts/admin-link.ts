// Makes the private link of the admin dashboard.
//
//   npm run admin:link
//
// Saves a new random key in .env and prints the link. Restart the site, then open the link once
// in each browser that uses the dashboard. Links made before stop working.

import { randomBytes } from "node:crypto";
import { writeEnv } from "./env-tools";

const key = randomBytes(24).toString("base64url");
writeEnv({ ADMIN_LINK_KEY: key });

console.log(`Saved in .env. Restart the site, then open this link once in your browser:

  http://localhost:3000/admin?key=${key}

On the online site, add ADMIN_LINK_KEY from .env to the environment settings and use the same
link with the site's own address. Keep the link private, like a password.`);
