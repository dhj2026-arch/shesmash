# HerSmash reference

## Routes

| Path | Role |
| --- | --- |
| `/[lang]` | Home: Hero, Schedule, Venue, Project, Partners |
| `/[lang]/inscription` | Registration |
| `/[lang]/merci` | Thank-you after demo or Stripe |
| `/[lang]/regles` | Animated rules + Remotion video |
| `/[lang]/admin` | Organiser list, CSV, flyer QR |
| `POST /api/register` | Create registration, Stripe session or demo redirect |
| `POST /api/webhooks/stripe` | `checkout.session.completed` → paid; `expired` → cancelled |
| `POST /api/admin/login` | Sets `hersmash_admin` cookie to raw `ADMIN_PASSWORD` |
| `GET /api/admin/export` | CSV |
| `GET /api/qr` | Home or register QR (`target=home\|register`) |

Locales: `fr` (default), `en`. Middleware sets `x-hersmash-locale` and `hersmash_lang`.

## Key files

| File | Why |
| --- | --- |
| `lib/config.ts` | Tournament facts |
| `lib/i18n.ts` | All FR/EN copy |
| `lib/types.ts` | `Registration` / `RegistrationInput` |
| `lib/validate.ts` | POST body parsing |
| `lib/registrations.ts` | File store + Neon store, capacity, CSV |
| `lib/pricing.ts` | CHF totals and Stripe line items |
| `lib/stripe.ts` | Checkout session |
| `lib/admin.ts` | Cookie check |
| `lib/rules.ts` | Rules page copy and quiz |
| `components/RegisterForm.tsx` | Form; `normalizeForm` keeps inputs controlled |
| `app/globals.css` | Colors, `.display`, `.ribbon`, `.shuttle-bg` |
| `middleware.ts` | Locale redirect |
| `video/` | Remotion rules videos (excluded from root `tsconfig`) |

## Env (see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (Stripe redirects, metadata) |
| `QR_SITE_URL` | Optional override encoded in flyer QRs |
| `STRIPE_SECRET_KEY` | Empty → demo mode |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe.js (unused until Checkout is live) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signature |
| `DATABASE_URL` / `POSTGRES_URL` | Neon. Empty → `data/registrations.json` |
| `ADMIN_PASSWORD` | Admin gate |

Planned (abuse-protection plan, not in `.env.example` yet): `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `IP_SALT`.

## Registration record

`id`, `createdAt`, `status` (`pending` \| `paid` \| `cancelled` \| `demo`), identity fields, `level` (empty if apéro-only), `doubles`, `doublesPartner`, `aperitif`, `photoConsent`, `club`, `amountChf`, optional Stripe ids.

Pending rows hold a place for 1 hour (`PENDING_TTL_MS`). Paid and demo always count.

## Design tokens

```
--color-wine: #5a0f2d
--color-wine-deep: #3a081c
--color-pink: #feb3c8
--color-pink-hot: #e9799c
--color-blush: #fff0f4
--color-cream: #fff9fb
--color-muted: #7a5362
```

Fonts: Barlow Condensed (display), Outfit (body).

## Current shipped behaviour (Dec 2026)

- Doubles-only, three levels, optional apéro
- Insurance disclaimer on `/inscription` (banner + payment sidebar)
- Optional photo-consent checkbox; admin column Photos Oui/Non; CSV `photoConsent`
- Live site: https://hersmash.vercel.app (Vercel from `main`)
- Stripe keys not set in production → demo confirmations still take capacity
- Abuse-protection plan is **not** implemented

## Local commands

```bash
cp .env.example .env.local   # set ADMIN_PASSWORD
npm install                  # or bun install
npm run dev                  # http://localhost:3000
npm run build
QR_SITE_URL=https://hersmash.vercel.app npm run qr
```

Rules video (macOS, network for voices):

```bash
cd video && bun install
npm run voice && npm run sfx
npm run render:fr && npm run render:en
npm run poster:fr && npm run poster:en
```

## Organiser contacts (public on the site)

- caro.racloz@outlook.com
- indira.dickhauser@bluewin.ch
- Phones: 079 697 00 45, 078 824 95 65
