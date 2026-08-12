# Sevadesk

> Simple operations for Devalayas — donations, seva bookings, and events in one platform.

**Sevadesk** is open-source management software for Devalayas (Hindu temples). The name
comes from *seva* — the offerings and services a temple performs — and the app is the desk
where a temple runs them: publishing its sevas, taking bookings and donations online, and
managing events from one dashboard. It is multi-tenant: a single deployment serves many
temples, each with its own pages, admins, and Stripe account.

Open source · Free to start · Built with Next.js, Prisma, Supabase, and Stripe.

---

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/lakshmigirijatalagadadeevi/sevadesk
cd sevadesk
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Then fill in `.env.local`:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase → Settings → Database → Connection string |
| `AUTH_SECRET` | Run `openssl rand -base64 32` |
| `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard → Webhooks → your endpoint |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard → API keys |
| `RESEND_API_KEY` | resend.com → API Keys |

### 3. Set up the database

```bash
npm run db:generate   # generate Prisma client
npm run db:push       # push schema to Supabase (no migration files in dev)
```

### 4. Run locally

```bash
npm run dev
```

App is running at `http://localhost:3000`.

---

## Project structure

```
src/
  app/
    [slug]/               # Public temple pages (homepage, sevas, events, donate)
    admin/
      login/              # Admin login page
      [slug]/             # Admin dashboard + management pages
    api/
      auth/               # Auth.js handler
      bookings/           # POST: create seva booking + Stripe PaymentIntent
      donations/          # POST: create donation + Stripe PaymentIntent
      stripe/             # POST: Stripe webhook (confirms payments, sends emails)
  lib/
    prisma.ts             # Prisma client singleton
    auth.ts               # Auth.js config
    stripe.ts             # Stripe client
    email.ts              # Resend email helpers
  components/             # Shared UI components (add as you build)
prisma/
  schema.prisma           # Full data model
```

---

## Deploying to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add all environment variables from `.env.example` in Vercel's dashboard
4. Deploy — Vercel handles everything else

For Stripe webhooks, set the endpoint to:
`https://your-domain.vercel.app/api/stripe`

---

## Creating your first temple

Use Prisma Studio to seed your first temple record:

```bash
npm run db:studio
```

Or add a seed script at `prisma/seed.ts` (recommended for open source contributors).

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | Supabase (Postgres) |
| ORM | Prisma |
| Auth | Auth.js v5 |
| Payments | Stripe |
| Email | Resend |
| Hosting | Vercel |
| Styling | Tailwind CSS |

---

## Contributing

This is an open source project built for the Hindu temple community.
PRs welcome — please open an issue first for large changes.

## License

MIT
