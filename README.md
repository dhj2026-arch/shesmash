# HerSmash

Website for the HerSmash girls’ and women’s badminton day — **Sunday 14 March 2027**, Salle Omnisports du Vieux-Moulin, Lausanne.

The public site is bilingual (**French** `/fr`, **English** `/en`). Registrations: doubles only (CHF 8.– per player) in three levels (beginner, intermediate, advanced), and the apéro (CHF 10.–), which can also be booked on its own. Payments: card, Apple Pay, TWINT via Stripe.

## Run locally

```bash
cp .env.example .env.local
# set ADMIN_PASSWORD (required for /admin)
bun install   # or npm install
bun run dev   # or npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (redirects to `/fr` or `/en` from the browser language).

Without Stripe keys, the form still records an inscription and lands on the thank-you page (demo mode).

## Flyer QR codes

Print-ready files live in `public/print/` (SVG + 2048px PNG). Use `qr-fr` for French flyers and `qr-en` for English flyers. The bilingual lockup is `flyer-lockup.svg`.

```bash
# After the site has a public URL:
QR_SITE_URL=https://your-domain.ch bun run qr
# or
bun run qr -- https://your-domain.ch
```

You can also download them from `/fr/admin` or `/en/admin`. Print at least 3–4 cm wide on white, and keep the quiet margin around the code.

## Rules video

The narrated rules videos (`public/video/hersmash-rules-{fr,en}.mp4`) are built with Remotion in `video/` (macOS, needs network for the voices). Edit the narration in `video/src/script.ts`, then:

```bash
cd video
bun install
npm run voice        # regenerates the voice clips and timings
npm run sfx          # sound effects and music loop
npm run studio       # preview
npm run render:fr && npm run render:en
npm run poster:fr && npm run poster:en
```

## Stripe (card, Apple Pay, TWINT)

1. Create a **Swiss** Stripe account (currency CHF).
2. Enable **TWINT** and wallets (Apple Pay / Google Pay) in the Dashboard.
3. Put the keys in `.env.local`:

```
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_SITE_URL=https://your-domain.ch
```

4. Webhook endpoint: `POST /api/webhooks/stripe` for `checkout.session.completed` and `checkout.session.expired`.
5. For Apple Pay in production, add the domain in Stripe → Payment method domains.

## Admin

`/fr/admin` or `/en/admin` lists inscriptions and exports CSV. Cookie auth uses `ADMIN_PASSWORD`.

Registrations are stored in Postgres when `DATABASE_URL` (or `POSTGRES_URL`) is set. On Vercel, add a Neon database from the project's Storage tab; the table is created on first use. Without a database URL, local development falls back to `data/registrations.json` (gitignored).

## Config

Facts (prices, venue, times) live in `lib/config.ts`. All FR/EN copy lives in `lib/i18n.ts`. Playing levels are `levelIds` in `lib/config.ts`, with their labels in `register.levels`.

## Agent handoff

Cursor and other coding agents should start from [`AGENTS.md`](AGENTS.md). Project skill: [`.cursor/skills/hersmash/SKILL.md`](.cursor/skills/hersmash/SKILL.md). Planned anti-spam work: [`docs/plans/registration-abuse-protection.md`](docs/plans/registration-abuse-protection.md).
