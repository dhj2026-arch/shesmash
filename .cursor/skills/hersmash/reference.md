# HerSmash reference

## Routes

| Path | Role |
| --- | --- |
| `/[lang]` | Home: Hero, Schedule, Venue, Project, Partners |
| `/[lang]/inscription` | Registration |
| `/[lang]/inscription/verifier` | 6-digit email code |
| `/[lang]/merci` | Thank-you with amount to bring (cash or TWINT). No calendar UI. |
| `/[lang]/regles` | Animated rules + Remotion video |
| `/[lang]/admin` | Organiser list, CSV, flyer QR |
| `POST /api/register` | Save unverified entry, email (or log) a 6-digit code |
| `POST /api/register/verify` | Confirm code, take a place, email confirmation to `registration.email` (once), redirect to thank-you |
| `POST /api/register/resend` | New code, max 3, 60s apart |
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
| `lib/registrations.ts` | File store + Neon store, capacity, CSV; `justConfirmed` on first verify |
| `lib/emailCode.ts` | 6-digit code generate / HMAC / match (Node only) |
| `lib/mailer.ts` | `sendVerificationEmail`, `sendConfirmationEmail` |
| `lib/calendar.ts` | `.ics` + Google Calendar URL for the **email**, not the site |
| `lib/pricing.ts` | CHF totals shown as amount to bring |
| `lib/stripe.ts` | Checkout session (unused) |
| `lib/admin.ts` | Cookie check |
| `lib/rules.ts` | Rules page copy and quiz |
| `components/RegisterForm.tsx` | Form; `normalizeForm` keeps inputs controlled |
| `app/globals.css` | Colors, `.display`, `.ribbon`, `.shuttle-bg` |
| `middleware.ts` | Locale redirect |
| `video/` | Remotion rules videos (excluded from root `tsconfig`) |

## Env (see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (thank-you links, metadata) |
| `QR_SITE_URL` | Optional override encoded in flyer QRs |
| `STRIPE_*` | Unused. Payment is onsite. |
| `DATABASE_URL` / `POSTGRES_URL` | Neon. Empty → `data/registrations.json` |
| `ADMIN_PASSWORD` | Admin gate |
| `SMTP_USER` / `SMTP_PASS` | Gmail app password for the verification **code and confirmation** |
| `SMTP_FROM` | Optional From header |
| `EMAIL_CODE_SECRET` | Optional HMAC secret; falls back to `ADMIN_PASSWORD` |

Set production SMTP at https://vercel.com/dhj0427-5491/shesmash/settings/environment-variables (not `.env.local`). Local test Gmail stays in gitignored `.env.local`. Planned live sender: `hersmash.lausanne@gmail.com`.

Still planned: `IP_SALT` for rate limits.

## Registration record

`id`, `createdAt`, `status` (`unverified` until the email code is entered, then `confirmed`; legacy `pending` \| `paid` \| `cancelled` \| `demo`), identity fields, `level` (empty if not playing doubles), `doubles`, `doublesPartner`, `training`, `aperitif`, `photoConsent`, `club`, `amountChf`, hashed email code fields. `confirmed`, `paid` and `demo` occupy a place. `unverified` does not.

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

- Doubles-only, three levels, optional free training, optional apéro
- Insurance disclaimer on `/inscription`
- Optional free training checkbox; admin column Entraînement Oui/Non; CSV `training`
- Optional photo-consent checkbox; admin column Photos Oui/Non; CSV `photoConsent`
- Payment onsite (cash or TWINT); form shows amount to bring; thank-you repeats it
- Email code required before a place is taken
- One confirmation email to the form address after first successful verify (`.ics` + Google link in the mail). **No** add-to-calendar UI on the site.
- Live site: https://hersmash.vercel.app (Vercel from `main`)
- Remaining abuse-protection (rate limits, bot trap, admin delete) is **not** implemented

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
