# Admission Care — Next.js + MongoDB Atlas

White-label, Bengali, mobile-first lead-generation landing site + admin CMS.
Migrated from TanStack Start + Supabase to **Next.js (App Router, JavaScript) +
MongoDB Atlas**.

## Stack
- Next.js 16 (App Router) · React 19 · JavaScript (JSDoc + Zod)
- MongoDB Atlas via Mongoose (cached serverless connection)
- Auth.js (NextAuth v5) — Credentials, bcrypt, JWT; single admin via `ADMIN_EMAIL`
- Tailwind v4 + shadcn/ui + lucide-react + embla + qrcode.react
- Deploy target: Vercel

## Local setup
```bash
nvm use                      # Node 20.19+/22 (.nvmrc)
cp .env.example .env.local   # fill in the values
npm install
npm run migrate              # import data into Atlas (one-time, from migration-export/data.json)
npm run build && npm run start   # http://localhost:3000  (build+start is reliable; `next dev` also works)
```

### Required env (`.env.local`)
| Var | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string (include the db name) |
| `AUTH_SECRET` | Auth.js secret — generate with `npx auth secret` |
| `ADMIN_EMAIL` | The only email allowed into `/admin` (first login auto-creates it) |
| `TENANT_ID` | Single tenant per deploy (default `default`) |
| `NEXT_PUBLIC_SITE_NAME` / `NEXT_PUBLIC_SITE_URL` | Optional fallbacks (brand/URL are also editable in admin → Site Settings) |

## Scripts
| Script | Does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev / build / production |
| `npm run migrate` | Import `migration-export/data.json` → MongoDB |
| `npm run seed` | Seed default content for a brand-new client (gaps only) |
| `npm test` | Unit tests (validation, theme) — Vitest |
| `npm run verify:backend` | Integration check of content/row/lead CRUD against Atlas |

## Architecture
- **Public site** `/` — server component reads `getSiteData()` from Mongo; `HomeClient` renders. Dynamic SEO via `generateMetadata()`; theme injected from the `theme` content record (no flash). Lead form → `POST /api/leads` (Zod + BD phone normalize + honeypot + rate limit).
- **Admin** `/admin` — Auth.js gated; all mutations are server actions behind `requireAdmin()` (the RLS contract, enforced in code). Structured content editor + Site Settings / Title / Theme + CRUD tabs + Leads (status, delete, CSV export).
- **Security contract:** public read of content + active rows · anonymous lead create allowed · lead read/update/delete + all content writes admin-only.

## Deploy to Vercel
1. Push this repo to GitHub.
2. Vercel → **New Project** → import the repo (framework auto-detected: Next.js).
3. **Environment Variables** — add all from `.env.example` (set `NEXT_PUBLIC_SITE_URL`
   to the production domain, `AUTH_SECRET` to a fresh secret, real `MONGODB_URI`).
4. In **MongoDB Atlas → Network Access**, allow Vercel egress (or `0.0.0.0/0` for
   a quick start) and use a least-privilege DB user.
5. Deploy. Then map the client's custom domain in Vercel.
6. First admin login at `/admin` with `ADMIN_EMAIL` creates the account.

See `docs/NEW_CLIENT.md` for the full per-client onboarding runbook and
`docs/MIGRATION_NOTES.md` for the old→new mapping.
# admissioncare
