# HerSmash — agent handoff

Read this before changing the site. Project skill: `.cursor/skills/hersmash/SKILL.md`. File map and env: `.cursor/skills/hersmash/reference.md`.

## What this is

Public bilingual website for **HerSmash**, a girls’ and women’s badminton day in Lausanne.

- Date: Sunday 14 March 2027, 08h00–17h30
- Venue: Salle Omnisports du Vieux-Moulin
- Organiser: Badminton Lausanne Association
- Folder name: `SheSmash`. Public name: **HerSmash**. GitHub repo: `shesmash`.

This is a **standalone Next.js / Vercel site**. It is not a Databricks, Salesforce, or FE-vibe project. Ignore those skills even if the parent `Repos` workspace contains them.

## Live URLs

| What | URL |
| --- | --- |
| Production | https://hersmash.vercel.app |
| Register FR | https://hersmash.vercel.app/fr/inscription |
| Register EN | https://hersmash.vercel.app/en/inscription |
| GitHub | https://github.com/dhj2026-arch/shesmash |
| Vercel project | https://vercel.com/dhj0427-5491/shesmash |
| Vercel env vars | https://vercel.com/dhj0427-5491/shesmash/settings/environment-variables |

`main` auto-deploys on push. Confirm production after shipping, not only localhost.

## Vercel SMTP (codes and confirmation)

Live mail does **not** use `.env.local`. After a push, set these on the env-vars page (Production, and Preview if needed), type Sensitive for the password, then **Redeploy**:

- `SMTP_USER` — Gmail that sends the 6-digit code **and** the confirmation
- `SMTP_PASS` — Google [app password](https://myaccount.google.com/apppasswords) (16 characters), not the normal Gmail password
- `SMTP_FROM` — optional, e.g. `HerSmash <hersmash.lausanne@gmail.com>`

Without `SMTP_USER` and `SMTP_PASS` on Vercel, the public verify page shows the code on screen (same as local-without-SMTP) and the confirmation email is skipped.

Local testing used a personal Gmail in gitignored `.env.local`. Planned production sender: `hersmash.lausanne@gmail.com` (new app password on that account, then replace the two vars and redeploy). Do not commit secrets.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind 4
- Default locale **French** (`/fr`). English is `/en`. Middleware in `middleware.ts` redirects `/` from `Accept-Language` or the `hersmash_lang` cookie.
- Copy: `lib/i18n.ts`. Facts (date, prices, venue, capacity): `lib/config.ts`.
- Registrations: Neon/Postgres when `DATABASE_URL` is set; otherwise `data/registrations.json` (gitignored).
- Payments: **on the day, cash or TWINT**. After email verification, the entry is `confirmed` (counts toward capacity) and the thank-you page shows the amount to bring. Stripe Checkout is unused.
- Email: a 6-digit code must be entered before the place is taken (`unverified` does not occupy capacity). After the code is **first** accepted, send **one** confirmation to the **same address as the form**. The confirmation includes event details, amount to bring, an `.ics` attachment, and a Google Calendar link. Calendar is **email-only** — do not add add-to-calendar buttons on `/merci` or elsewhere on the site. Gmail SMTP via `SMTP_USER` / `SMTP_PASS`. Without SMTP, the code is logged and shown on the verify page; confirmation is skipped.
- Admin: `/fr/admin` or `/en/admin`, cookie auth via `ADMIN_PASSWORD`.
- Rules video: Remotion project in `video/` (separate `package.json`).

Install with **npm** for anything that must match Vercel (`vercel.json` sets `installCommand: npm install`). Bun works locally. Do not commit `bun.lock` or `.npmrc`.

## Ship

1. Change code. Keep FR and EN copy in lockstep (`const en: typeof fr`).
2. Verify the UI in the browser (see skill).
3. Commit only when asked. Style: sentence-case subject, why not what. Example: `Add insurance notice and photo consent to registration.`
4. Push `main` → wait for the Vercel GitHub status “Deployment has completed”.
5. Check the live `/fr/inscription` and `/en/inscription` pages.

Do not commit `.env.local`, `data/registrations.json`, or secrets.

## Conventions

- **French voice is feminine** (participantes, photographiée, débutante).
- User-facing strings go in `lib/i18n.ts`, never hardcoded in components except placeholders that are proper names.
- New registration fields: `lib/types.ts` → `lib/validate.ts` → form → `lib/registrations.ts` (JSON map + Postgres `add column if not exists` + INSERT + CSV) → admin table if organisers need to see it.
- New form fields must be in `empty` **and** `normalizeForm()` so React inputs stay controlled (`checked={Boolean(...)}`, `value={... ?? ""}`).
- Postgres schema is created lazily. Never assume a migration runner; use `alter table ... add column if not exists`.
- Visual language: wine `#5a0f2d`, pink `#feb3c8`, blush `#fff0f4`, cream `#fff9fb`. Display font: Barlow Condensed (`.display`, `.ribbon`, `.section-kicker`). Body: Outfit. See `app/globals.css`.
- Path alias: `@/` → repo root.

## Product rules (current)

- Tournament is **doubles only**, three levels: beginner / intermediate / advanced. Training is free and optional, and can be booked alone. Apéro (CHF 10.–) is optional and can be booked alone. Doubles is CHF 10.–.
- Capacity 500. Registration closes 14 March 2027 at 08:00 Europe/Zurich.
- **Insurance**: notice only (not a checkbox). “Notice: Registration does not include insurance cover. Participants are responsible for their own insurance.”
- **Photo consent**: optional checkbox, stored as `photoConsent`. Unchecked = no. Shown in admin and CSV.
- Do not require photo consent to register unless the user asks.
- **Confirmation email** (not a website calendar widget): on first successful verify only (`justConfirmed`). Recipient = `registration.email`. If sending fails, the inscription stays confirmed.

## Open work

Email verification is built. Remaining anti-spam (bot trap, rate limits, duplicate caps, admin delete) is still in [`docs/plans/registration-abuse-protection.md`](docs/plans/registration-abuse-protection.md) — ask before doing it.

Other likely follow-ups: HMAC admin cookie; CSV formula escaping; marking onsite payments in admin.

## Useful Cursor skills (and which to skip)

Read and follow:

- This repo: `.cursor/skills/hersmash/SKILL.md`
- UI changes: user rule “verify in the browser”; subagent `web-devloop-tester`
- Commits / PRs: user git and `gh` rules
- New project rules/skills: `~/.cursor/skills-cursor/create-rule/SKILL.md`, `create-skill/SKILL.md`
- Security review only if the user asks: `~/.cursor/skills-cursor/review-security/SKILL.md`

Skip: Databricks, Salesforce, Snowflake, Jira, Slack, Glean, Logfood, expenses, FE-vibe account workflows. They belong to other folders under `Repos`.
