This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Admin dashboard

`/admin` manages the quote requests, stones, finishes, projects and website texts. It has one password.

```bash
npm run admin:password
```

This asks for a password and writes `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` to `.env`. Restart the
site afterwards. Run it again to change the password. The online site needs the same two values in its own
environment settings.

### Private link

```bash
npm run admin:link
```

This writes `ADMIN_LINK_KEY` to `.env` and prints the private link, `/admin?key=…`. Restart the site, then
open the link once in each browser that uses the dashboard; after that `/admin` works there for a year.
Everyone else gets a "not found" page. Run it again to replace a link that leaked. The online site needs
`ADMIN_LINK_KEY` in its own environment settings, and without it `/admin` shows the login page to everyone.

### Photos

Photos uploaded in the dashboard are kept in a private Vercel Blob store and shown at `/photos/…`. To
connect it, once:

```bash
npx vercel link
npx vercel blob create-store sinai-rock-photos --access private --region fra1 --yes
```

On every computer that runs the site:

```bash
npx vercel link
npx vercel env pull .env.local
npm run storage:check
```

Then restart the site. On Vercel the store's settings are already there; another host needs
`BLOB_READ_WRITE_TOKEN` in its environment settings. A photo that is still in use is never deleted, and a
stone, project or page without its own photo shows the one in `public/img`.

### Good to know

- Every function that reads or changes data for the dashboard starts with `requireAdmin()` (`lib/admin/session.ts`).
- After each change `refreshWebsite()` clears the website's saved pages, so visitors see it on their next visit.
- Do not run `npm run import:prototype -- --apply` any more: it would put the prototype's texts back.
