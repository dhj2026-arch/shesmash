---
name: hersmash
description: >-
  Guides work on HerSmash (SheSmash), the bilingual Next.js badminton tournament
  site for Lausanne 2027. Use when editing SheSmash/HerSmash, registration,
  i18n, rules video, Vercel deploy, or hersmash.vercel.app.
---

# HerSmash workflows

Read [`AGENTS.md`](../../../AGENTS.md) first. File map and env: [`reference.md`](reference.md).

## Start of a session

1. Confirm cwd is `SheSmash` (sibling folders in `Repos` are unrelated).
2. `git status` / `git log -5 --oneline` — latest ship is on `main`, auto-deploys.
3. If the task is registration abuse protection, implement [`docs/plans/registration-abuse-protection.md`](../../../docs/plans/registration-abuse-protection.md). Do not substitute CAPTCHA or SMS unless asked.

## Copy and UI

- Put strings in `lib/i18n.ts` (FR + EN). Keep `en` assignable to `typeof fr`.
- Facts (prices, times, venue, capacity) stay in `lib/config.ts`.
- After UI/layout/copy changes: run `npm run dev` if needed, then exercise FR and EN in the browser (or `web-devloop-tester`). A screenshot is not enough.
- Hard-reload when checking console; HMR plus a new form field caused an uncontrolled-input warning before.

## Registration field checklist

When adding a form field:

1. `lib/types.ts` — `Registration` and `RegistrationInput`
2. `lib/validate.ts` — parse and return it
3. `components/RegisterForm.tsx` — `empty`, `normalizeForm`, input (`value={x ?? ""}` or `checked={Boolean(x)}`)
4. `lib/registrations.ts` — JSON default, `fromRow`, `CREATE TABLE` / `ALTER TABLE ... IF NOT EXISTS`, INSERT, `createRegistration`, `toCsv`
5. Admin and i18n if organisers must see it
6. Do not use a separate migration tool

## Deploy

```bash
# after an explicit ask to commit/push
git push origin HEAD
gh api repos/dhj2026-arch/shesmash/commits/$(git rev-parse HEAD)/status
# then open https://hersmash.vercel.app/fr/inscription and /en/inscription
```

Vercel builds with **npm**. Payment is onsite (cash or TWINT); do not wire Stripe unless asked.

Email codes: local `.env.local` (`SMTP_USER` / `SMTP_PASS`). Production: https://vercel.com/dhj0427-5491/shesmash/settings/environment-variables then Redeploy. Without those vars, the live verify page shows the code on screen and the confirmation email is skipped. Switch later to `hersmash.lausanne@gmail.com` (new app password). See `AGENTS.md`. After a successful code, send a confirmation with an `.ics` invite — do not send it again if the entry was already confirmed.

## Do not

- Use Databricks / Salesforce / FE-vibe skills on this repo
- Hardcode user-facing FR/EN strings in components
- Make photo consent required unless asked
- Commit secrets, `.env.local`, or `data/registrations.json`
- Treat `bun.lock` as the Vercel install path
