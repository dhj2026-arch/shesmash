# Plan: registration abuse protection (email verification code)

Status: **planned, not implemented** (11 December 2026).

Update 17 December 2026: payment is **onsite (cash or TWINT)**. Registration no longer uses Stripe. Every confirmed signup still takes a place, so this plan remains relevant — ignore the Stripe/`pending` branches.

Goal: stop fake or spam registrations. A 6-digit code is emailed to the address on the form, and it must be entered before a registration takes a place or goes to payment. On top of that, the plan adds a hidden bot trap, a per-IP rate limit, duplicate checks, stricter validation, and admin tools to validate, flag and delete entries.

Decisions so far:
- Payments: it's not sure yet whether Stripe will be live. Both cases must be protected.
- Protection level: standard, plus an email code. No SMS (cost) and no CAPTCHA (not needed with the email check).
- Sender: an organiser Gmail account with an app password. It's free, needs no domain, and allows 500 emails per day. The code goes to the email address the participant types in the form.

## The problem today

- [`app/api/register/route.ts`](../../app/api/register/route.ts) accepts any number of submissions from anyone, with any email address.
- Without Stripe keys, production runs in demo mode. Every demo registration permanently takes one of the 500 places, so a script could fill the tournament.
- With Stripe on, an unpaid ("pending") registration holds a place for 1 hour (`PENDING_TTL_MS` in [`lib/registrations.ts`](../../lib/registrations.ts)). Repeated submissions can block places.
- The CSV export doesn't neutralise formulas (cells starting with `=`, `+`, `-` or `@`). A fake name could run as a formula in Excel.
- The admin cookie stores the raw `ADMIN_PASSWORD`.

## New flow

```mermaid
flowchart TD
  submit[Form submit] --> checks{"Bot trap, rate limit, validation, duplicates"}
  checks -->|fail| reject[Error, or fake success for bots]
  checks -->|ok| unverified["Status unverified, no place taken. 6-digit code emailed, valid 15 min"]
  unverified --> codePage["Page: enter the code"]
  codePage -->|"wrong code, max 5 tries"| codePage
  codePage -->|"resend, 60 s cooldown, max 3"| unverified
  codePage -->|correct| room{"Place still available?"}
  room -->|no| full[Full message]
  room -->|"yes, Stripe set"| pending["Status pending, holds 30 min, Stripe Checkout"]
  room -->|"yes, no Stripe"| confirmed["Status confirmed, place taken, thank-you page"]
```

Only a verified email can take a place. A typo or a fake address never reaches the 500.

## Changes

### 1. Bot trap
Files: [`components/RegisterForm.tsx`](../../components/RegisterForm.tsx) and the register route.
- Add a hidden `website` field (off-screen, `tabIndex={-1}`, `autoComplete="off"`) and send `startedAt`, the time the form was shown.
- If the hidden field is filled or the form was sent in under 3 seconds, return a normal-looking success and save nothing.

### 2. Per-IP rate limit
In a new file, `lib/rateLimit.ts`:
- Use a Postgres table `attempts(key text, created_at timestamptz)`, created lazily like the registrations table. There's an in-memory fallback for the local file store.
- The key is a SHA-256 hash of the IP (from `x-real-ip` or `x-forwarded-for`) plus `IP_SALT`. Raw IPs are never stored.
- Limits:
  - Registration: 5 per hour and 15 per day per IP. The day limit leaves room for a club registering a group from one Wi-Fi.
  - Code checks: 20 per hour per IP. Resends: 5 per hour per IP.
  - Admin login: 10 per hour per IP.

### 3. Stricter validation
In [`lib/validate.ts`](../../lib/validate.ts):
- Maximum lengths: names 60, email 120, club and partner 80 characters.
- Names must contain letters (`\p{L}`) and must not contain URLs or `@`.
- Phone: digits, spaces, `+` and parentheses only, with 8–15 digits.
- Block disposable email domains (yopmail, mailinator, guerrillamail, 10minutemail, temp-mail, and similar).
- Strip control characters from all text fields.
- New FR/EN errors go in [`lib/i18n.ts`](../../lib/i18n.ts): `errors.tooMany`, `errors.duplicate`, `errors.emailDomain`, `errors.codeWrong`, `errors.codeExpired` and `errors.codeLocked`.

### 4. Duplicate checks
In [`lib/registrations.ts`](../../lib/registrations.ts):
- Reject a second active registration with the same email and the same first and last name.
- At most 4 active registrations per email, for parents registering several daughters.
- "Active" means paid, demo, confirmed, or pending within its hold time.
- Store `ip_hash` on each registration (`alter table ... add column if not exists`).
- A new attempt with the same email and name while an older one is still `unverified` replaces the old one, so a mistyped form doesn't lock people out.

### 5. Email sending
In a new file, `lib/mailer.ts`, using `nodemailer` added to [`package.json`](../../package.json):
- Gmail SMTP with an app password from an organiser Gmail account.
- Vercel env vars:
  - `SMTP_USER`: the Gmail address (type Config).
  - `SMTP_PASS`: the 16-character app password (type Secret).
  - `SMTP_FROM` (optional): for example `HerSmash <hersmash.lausanne@gmail.com>`.
- The FR/EN email:
  - Subject: "Votre code HerSmash : 123456" / "Your HerSmash code: 123456".
  - Body: the code, the 15-minute expiry, and the organiser contact.
- With no SMTP configured (local development), the code is printed to the server log and shown on the verification page, so the flow can be tested.

### 6. Code flow
- New status `unverified`, which doesn't count toward capacity.
- New columns `code_hash`, `code_expires_at`, `code_attempts`, `code_sent_count` and `code_sent_at`.
- The code is 6 random digits from `crypto.randomInt`, stored only as an HMAC hash and compared in constant time.
- `POST /api/register` validates the form, saves an `unverified` registration, emails the code, and returns `/[lang]/inscription/verifier?id=...`.
- `POST /api/register/verify` takes `{ id, code }`:
  - It checks the expiry and allows at most 5 wrong tries; after that the user must request a new code.
  - On success it takes a place with an atomic conditional update (same capacity rule as `insertIfRoom`).
  - It then either creates the Stripe session (`pending`) or sets `confirmed`, and returns the next URL.
- `POST /api/register/resend` sends a new code, at most 3 times, at least 60 seconds apart.
- New page `app/[lang]/inscription/verifier/page.tsx` with a client component:
  - "Code envoyé à j***@gmail.com".
  - A 6-digit input using `inputMode="numeric"` and `autoComplete="one-time-code"`.
  - A resend button with a countdown, and a "wrong email? start again" link.

### 7. After verification
- With Stripe:
  - Status `pending` with a 30-minute hold (`PENDING_TTL_MS` changes from 60 to 30 minutes, plus the matching SQL interval).
  - A 30-minute `expires_at` on the Checkout session in [`lib/stripe.ts`](../../lib/stripe.ts). Stripe's minimum is 30 minutes.
- Without Stripe: status `confirmed`, which counts as taken. The thank-you page in [`app/[lang]/merci/page.tsx`](../../app/[lang]/merci/page.tsx) shows the confirmation.
- Local development keeps the current `demo` behaviour.

### 8. Admin tools
In [`components/AdminClient.tsx`](../../components/AdminClient.tsx), with a new route `app/api/admin/registrations/[id]/route.ts`. Both actions sit behind the admin check.
- `DELETE` removes an entry, with a confirmation prompt. This also cleans up the leftover "TEST Supprimer" entry.
- `PATCH` manually validates an `unverified` entry, for someone whose email never arrived.
- A status filter: confirmed, paid, pending, unverified.
- "Suspect" badges when:
  - the same IP hash has more than 3 entries in 10 minutes,
  - an email has more than 2 entries, or
  - a name looks like gibberish (no vowels, or one character repeated).

### 9. Hardening
- In `toCsv`, prefix cells that start with `=`, `+`, `-` or `@` with `'`.
- Change the admin cookie to an HMAC of the password (`createHmac("sha256", ADMIN_PASSWORD).update("hersmash-admin")`) instead of the raw password.
- Put the check in one shared helper, `lib/adminAuth.ts`, used by [`app/api/admin/login/route.ts`](../../app/api/admin/login/route.ts), [`app/api/admin/export/route.ts`](../../app/api/admin/export/route.ts), the new registrations route and the admin page.

## Implementation checklist

- [ ] Bot trap: hidden field and minimum fill time (form and route)
- [ ] `lib/rateLimit.ts` (hashed IP, Postgres attempts table, in-memory fallback), applied to register, verify, resend and admin login
- [ ] Stricter `lib/validate.ts` and the new FR/EN errors
- [ ] Duplicate checks and the `ip_hash` column in `lib/registrations.ts`
- [ ] `nodemailer` and `lib/mailer.ts` (Gmail SMTP, FR/EN email, console fallback)
- [ ] Code flow: status `unverified`, hashed code, `/api/register/verify`, `/api/register/resend`, and the `/[lang]/inscription/verifier` page
- [ ] After verification: Stripe gives `pending` (30-min hold, Checkout `expires_at`); without Stripe it gives `confirmed`; thank-you page updated
- [ ] Admin: delete and manual-validate routes and buttons, suspect badges, status filter
- [ ] CSV formula escaping; HMAC admin cookie through `lib/adminAuth.ts`
- [ ] Tests, build, local end-to-end run, Vercel SMTP env vars, commit, push, deploy check

## Verification

- Extend the PGlite test:
  - `unverified` entries don't count toward capacity.
  - Right and wrong codes, expiry, and the 5-try limit.
  - Resend limits.
  - Verifying when the event is full.
  - Duplicates, the rate limit, and CSV escaping.
- Run `bun run build`, then test locally end to end with the code from the log:
  - Sign up, enter the code, reach the thank-you page.
  - Check that a wrong code, an expired code and a resend behave correctly.
  - Delete and validate an entry in the admin page.

## Gmail setup (to do before going live)

1. On the organiser Gmail account, turn on two-step verification: Google Account, then Security.
2. Create an app password at <https://myaccount.google.com/apppasswords>. Name it "HerSmash site".
3. In Vercel, under Settings and then Environment Variables, add `SMTP_USER` (the Gmail address) and `SMTP_PASS` (the app password, type Secret). Optionally add `IP_SALT`, any long random text, type Secret.
4. Redeploy, then send one real test registration to your own address.

## Not included (possible later)

- SMS codes: they cost about CHF 0.08–0.10 each with Twilio.
- A CAPTCHA (Cloudflare Turnstile): add it only if abuse continues despite the email check.
