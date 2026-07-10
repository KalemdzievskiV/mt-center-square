# MT Center Square

Website and admin panel for MT Center Square, Skopje. The owner manages
apartments, photos and prices from `/admin`; the public site is bilingual
(Macedonian / English) and reads everything from the database at request time.

- **Public site** — `/mk` and `/en`: hero, rate card, apartments, gallery with a
  lightbox, contact page.
- **Admin panel** — `/admin`: create and edit apartments, upload and reorder
  photos, pick a cover, set per-apartment price overrides, edit site defaults
  and contact details, change the admin password.
- **Rates** — site defaults of **4h · 1200 MKD**, **overnight · 1500 MKD**,
  **24h · 1800 MKD**. Any apartment can override any of the three; an empty
  field inherits the default.

Stack: Next.js 15 (App Router) · React 19 · TypeScript · Tailwind v4 ·
Prisma 7 + Postgres · Motion · sharp.

---

## Running locally

You need Node 20+ and a Postgres database.

```bash
npm install
cp .env.example .env        # then edit the values
npx prisma migrate dev      # create the schema
npm run db:seed             # admin user, default rates, 3 sample apartments
npm run dev
```

If you don't have Postgres to hand:

```bash
docker run -d --name mtcs-pg -p 55432:5432 \
  -e POSTGRES_USER=mtcs -e POSTGRES_PASSWORD=mtcs -e POSTGRES_DB=mtcs \
  postgres:16-alpine
# DATABASE_URL="postgresql://mtcs:mtcs@localhost:55432/mtcs?schema=public"
```

Then open <http://localhost:3000>. The admin panel is at `/admin`, using the
`ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`.

### Environment variables

| Variable         | Required  | Purpose                                                    |
| ---------------- | --------- | ---------------------------------------------------------- |
| `DATABASE_URL`   | yes       | Postgres connection string.                                 |
| `AUTH_SECRET`    | yes       | Signs the admin session cookie. **Minimum 32 characters.**  |
| `UPLOAD_DIR`     | no        | Where photos are written. Defaults to `./uploads`.          |
| `ADMIN_EMAIL`    | first run | Bootstraps the admin account if none exists.                |
| `ADMIN_PASSWORD` | first run | Same. Change it in the panel afterwards.                    |

Generate a secret with `openssl rand -base64 48`.

---

## Deploying to Railway

The repo ships a `Dockerfile` and a `railway.json`, so Railway needs no build
configuration. Three things must be set up, in this order.

### 1. Postgres

In your Railway project: **New → Database → Add PostgreSQL**.

### 2. The app service

**New → GitHub Repo**, point it at this repository. Railway reads
`railway.json` and builds the `Dockerfile`. Then set the variables:

| Variable         | Value                                                   |
| ---------------- | ------------------------------------------------------- |
| `DATABASE_URL`   | `${{Postgres.DATABASE_URL}}` (a reference, not a literal)|
| `AUTH_SECRET`    | output of `openssl rand -base64 48`                      |
| `UPLOAD_DIR`     | `/data/uploads`                                          |
| `ADMIN_EMAIL`    | the owner's email                                        |
| `ADMIN_PASSWORD` | a strong initial password                                |

`PORT` is injected by Railway; don't set it.

### 3. A volume for the photos — do not skip this

**Service → Settings → Volumes → Add Volume**, mount path `/data`.

Without a volume, uploaded photos are written to the container's filesystem and
are **silently destroyed on every redeploy**. The database rows survive, so the
site would render broken images. The mount path must match `UPLOAD_DIR`'s
parent: volume at `/data`, `UPLOAD_DIR=/data/uploads`.

### What happens on deploy

`npm run start:migrate` runs on boot:

1. `prisma migrate deploy` — applies any pending migrations.
2. `tsx scripts/ensure-admin.ts` — creates the settings row with the default
   rate card, and the admin account **only if no admin exists yet**. Rotating
   `ADMIN_PASSWORD` later will not overwrite a password changed in the panel.
3. `next start` — serves the app.

Railway health-checks `/api/health`, which fails if Postgres is unreachable.

### After the first deploy

Sign in at `https://<your-domain>/admin`, then go to **Settings → Account** and
change the password. Fill in the phone number, address and social links there
too — the footer and contact page read them from the database.

---

## Branding

**Colours.** Every colour is defined once, in the `@theme` block at the top of
[`src/app/globals.css`](src/app/globals.css). The logo is exactly two colours —
the near-black navy `#0e151f` and white — so the palette is that navy carried
through to tints and shades, with no third hue. Components reference semantic
aliases (`accent`, `surface`, `muted`, `on-dark`), never raw ramp steps.

**Logo.** [`public/logo-source.png`](public/logo-source.png) is the supplied
artwork. `scripts/make-logo-mask.ts` reduces it to an alpha mask at
`public/logo-mask.png`, which
[`wordmark.tsx`](src/components/site/wordmark.tsx) paints with `currentColor`.
One file therefore renders white on the transparent hero header and navy on the
light scrolled header, with the "MT" letters knocking out of the square either
way. After replacing the source art:

```bash
npx tsx scripts/make-logo-mask.ts   # rewrites public/logo-mask.png
```

The mask's aspect ratio is printed by that script and hard-coded in
`wordmark.tsx`; update it if the new artwork has different proportions.

## Photos

The owner uploads photos in the admin panel. For a bulk first import there is
also [`scripts/import-photos.ts`](scripts/import-photos.ts), which pushes a
directory of files through the same pipeline (capped at 2400px, converted to
WebP, EXIF stripped) and assigns them to apartments:

```bash
npx tsx scripts/import-photos.ts /path/to/photos
```

Edit the `ROOM_PHOTOS` map at the top of that file to say which photo belongs to
which apartment slug; the first of each list becomes the cover. `HERO` becomes
the homepage hero, which can also be set under **Admin → Settings → Homepage
hero photo**. Rerunning the script replaces the photos of the apartments it
names and deletes the files they previously referenced.

The hero is displayed full-screen, so it wants a photo at least ~1600px wide.
Anything smaller is upscaled by the browser and looks soft.

---

## Notes on the implementation

**Photos.** Uploads are re-encoded through sharp: capped at 2400px, converted to
WebP, and stripped of EXIF (including GPS). The bytes on disk are therefore a
real image regardless of what the client claimed the MIME type was. Files are
named `<uuid>.webp` and served from `/api/images/<name>` with a one-year
immutable cache; the route refuses any name it did not generate, so `../` cannot
escape the upload directory. Deleting an apartment deletes its files.

**Auth.** A signed JWT in an httpOnly cookie. `middleware.ts` redirects
unauthenticated visitors, but middleware is not the security boundary — every
admin server action and page calls `requireSession()` independently.

**Redirects.** Middleware rebuilds the public origin from `x-forwarded-proto` /
`x-forwarded-host`. Next reports its own origin (`localhost:$PORT`) in
`request.url` and `request.nextUrl`, which behind Railway's proxy would redirect
visitors to `https://localhost:3000/`.

**The mobile menu is a sibling of `<header>`, not a child.** The header sets
`backdrop-filter`, and a filtered element becomes the containing block for its
`position: fixed` descendants — nesting the overlay inside collapsed it to the
header's own height, so the page showed straight through it.

**Forms.** React 19 resets an uncontrolled form once its action resolves, so the
admin actions echo the submitted values back in their state. Without that, a
validation error would wipe everything the owner had typed.

**Rendering.** The data-backed pages are `force-dynamic`. Edits in the panel
appear immediately, and — importantly — `next build` never contacts the
database, so the Docker image builds without one.

---

## Scripts

| Command                 | Does                                                      |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Dev server.                                               |
| `npm run build`         | `prisma generate` + `next build`.                         |
| `npm start`             | Serve a built app.                                        |
| `npm run start:migrate` | Migrate, bootstrap admin, then serve. Used in production. |
| `npm run db:migrate`    | Create/apply a migration in dev.                          |
| `npm run db:seed`       | Admin + defaults + 3 sample apartments.                   |
| `npm run db:studio`     | Prisma Studio.                                            |
| `npm run typecheck`     | `tsc --noEmit`.                                           |
| `npm run lint`          | ESLint.                                                   |
