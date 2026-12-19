"use client";

import { useMemo, useState } from "react";
import { formatChf, tournament, type LevelId } from "@/lib/config";
import { getMessages, interpolate, type Locale } from "@/lib/i18n";
import { computeAmount, lineItems } from "@/lib/pricing";

type Props = {
  lang: Locale;
  remaining: number;
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  level: LevelId | "";
  doubles: boolean;
  doublesPartner: string;
  training: boolean;
  aperitif: boolean;
  photoConsent: boolean;
  club: string;
};

const empty: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  level: "",
  doubles: true,
  doublesPartner: "",
  training: false,
  aperitif: false,
  photoConsent: false,
  club: "",
};

function normalizeForm(form: Partial<FormState> = {}): FormState {
  return {
    firstName: form.firstName ?? "",
    lastName: form.lastName ?? "",
    email: form.email ?? "",
    phone: form.phone ?? "",
    level: form.level ?? "",
    doubles: form.doubles ?? true,
    doublesPartner: form.doublesPartner ?? "",
    training: form.training ?? false,
    aperitif: form.aperitif ?? false,
    photoConsent: form.photoConsent ?? false,
    club: form.club ?? "",
  };
}

export function RegisterForm({ lang, remaining }: Props) {
  const t = getMessages(lang);
  const r = t.register;
  const [draft, setDraft] = useState<FormState>(empty);
  const form = normalizeForm(draft);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const closed = remaining <= 0;

  const amount = useMemo(
    () => computeAmount(form),
    [form.doubles, form.aperitif],
  );
  const items = useMemo(
    () => lineItems(form, lang),
    [form.doubles, form.training, form.aperitif, lang],
  );
  const canSubmit = form.doubles || form.training || form.aperitif;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setDraft((f) => normalizeForm({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          locale: lang,
        }),
      });
      const data = (await res.json()) as { error?: string; url?: string; id?: string; devCode?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || t.errors.registerFailed);
      }
      if (data.id && data.devCode) {
        sessionStorage.setItem(`hersmash-dev-code:${data.id}`, data.devCode);
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : r.genericError);
      setLoading(false);
    }
  }

  if (closed) {
    return (
      <div className="rounded-3xl bg-blush p-8 text-wine">
        <h2 className="display text-4xl">{r.fullTitle}</h2>
        <p className="mt-3 text-muted">
          {interpolate(r.fullBody, { n: tournament.capacity })}{" "}
          <a className="underline" href={`mailto:${tournament.organizer.emails[0]}`}>
            {tournament.organizer.emails[0]}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={r.firstName}>
            <input
              required
              value={form.firstName ?? ""}
              onChange={(e) => update("firstName", e.target.value)}
              autoComplete="given-name"
            />
          </Field>
          <Field label={r.lastName}>
            <input
              required
              value={form.lastName ?? ""}
              onChange={(e) => update("lastName", e.target.value)}
              autoComplete="family-name"
            />
          </Field>
        </div>
        <Field label={r.email}>
          <input
            required
            type="email"
            value={form.email ?? ""}
            onChange={(e) => update("email", e.target.value)}
            autoComplete="email"
          />
        </Field>
        <p className="-mt-3 text-xs text-muted">{r.emailCodeHelp}</p>
        <Field label={r.phone}>
          <input
            required
            type="tel"
            placeholder="+41 79 000 00 00"
            value={form.phone ?? ""}
            onChange={(e) => update("phone", e.target.value)}
            autoComplete="tel"
          />
        </Field>
        <Field label={r.club}>
          <input
            value={form.club ?? ""}
            onChange={(e) => update("club", e.target.value)}
            placeholder="Badminton Lausanne Association"
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-3 rounded-3xl border border-wine/10 bg-white p-5">
          <input
            type="checkbox"
            checked={Boolean(form.training)}
            onChange={(e) => update("training", e.target.checked)}
            className="mt-1"
          />
          <span>
            <strong className="text-wine">{r.trainingLabel}</strong>
            <span className="text-muted"> — {r.free}</span>
            <p className="mt-1 text-sm text-muted">{r.trainingHelp}</p>
          </span>
        </label>

        <fieldset className="rounded-3xl border border-wine/10 bg-white p-5">
          <legend className="section-kicker px-1">{r.events}</legend>
          <p className="mb-4 text-sm text-muted">{r.eventsHelp}</p>
          <label className="flex cursor-pointer items-start gap-3 py-2">
            <input
              type="checkbox"
              checked={Boolean(form.doubles)}
              onChange={(e) => update("doubles", e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="text-wine">{r.doublesLabel}</strong>
              <span className="text-muted"> — {formatChf(tournament.prices.doubles)}</span>
            </span>
          </label>
          {form.doubles ? (
            <div className="space-y-4 pt-3">
              <div role="radiogroup" aria-label={r.level}>
                <p className="text-sm font-medium text-wine">{r.level}</p>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
                  {tournament.levelIds.map((id) => (
                    <label
                      key={id}
                      className={`cursor-pointer rounded-2xl border p-3 transition-colors ${
                        form.level === id
                          ? "border-wine bg-blush"
                          : "border-wine/15 bg-white hover:border-wine/40"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="level"
                          required
                          value={id}
                          checked={form.level === id}
                          onChange={() => update("level", id)}
                        />
                        <strong className="text-wine">{r.levels[id].label}</strong>
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted">
                        {r.levels[id].hint}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <Field label={r.partner}>
                <input
                  value={form.doublesPartner ?? ""}
                  onChange={(e) => update("doublesPartner", e.target.value)}
                  placeholder={r.partnerPlaceholder}
                />
              </Field>
              <p className="text-xs text-muted">{r.levelHelp}</p>
            </div>
          ) : null}
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-3xl border border-wine/10 bg-white p-5">
          <input
            type="checkbox"
            checked={Boolean(form.aperitif)}
            onChange={(e) => update("aperitif", e.target.checked)}
            className="mt-1"
          />
          <span>
            <strong className="text-wine">{r.aperitifLabel}</strong>
            <span className="text-muted"> — {formatChf(tournament.prices.aperitif)}</span>
            <p className="mt-1 text-sm text-muted">{r.aperitifHelp}</p>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-3xl border border-wine/10 bg-white p-5">
          <input
            type="checkbox"
            checked={Boolean(form.photoConsent)}
            onChange={(e) => update("photoConsent", e.target.checked)}
            className="mt-1"
          />
          <span>
            <strong className="text-wine">{r.photoConsentLabel}</strong>
            <p className="mt-1 text-sm text-muted">{r.photoConsentHelp}</p>
          </span>
        </label>
      </div>

      <aside className="h-fit rounded-3xl bg-wine p-6 text-pink lg:sticky lg:top-24">
        <p className="section-kicker text-pink/70">{r.summary}</p>
        <p className="mt-2 text-sm text-pink/80">
          {interpolate(r.remaining, { remaining, capacity: tournament.capacity })}
        </p>
        <ul className="mt-6 space-y-2 text-sm">
          {items.length === 0 ? (
            <li className="text-pink/70">{r.pickOne}</li>
          ) : (
            items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>{item.label}</span>
                <span>{item.amount === 0 ? r.free : formatChf(item.amount)}</span>
              </li>
            ))
          )}
        </ul>
        <p className="display mt-6 flex justify-between border-t border-pink/20 pt-4 text-3xl text-white not-italic">
          <span>{r.toBring}</span>
          <span>{formatChf(amount)}</span>
        </p>
        <p className="mt-4 text-xs leading-5 text-pink/75">{r.payOnsite}</p>
        <p className="mt-3 text-xs leading-5 text-pink/75">{r.insurance}</p>
        {error ? <p className="mt-4 rounded-2xl bg-pink/15 px-3 py-2 text-sm text-white">{error}</p> : null}
        <button
          type="submit"
          disabled={loading || !canSubmit}
          className="mt-6 w-full rounded-full bg-pink py-3 text-sm font-semibold text-wine disabled:opacity-50"
        >
          {loading ? r.saving : r.submit}
        </button>
      </aside>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-wine">
      {label}
      <div className="mt-1.5 [&_input]:w-full [&_input]:rounded-2xl [&_input]:border [&_input]:border-wine/15 [&_input]:bg-white [&_input]:px-4 [&_input]:py-3 [&_input]:outline-none [&_input]:focus:border-wine [&_select]:w-full [&_select]:rounded-2xl [&_select]:border [&_select]:border-wine/15 [&_select]:bg-white [&_select]:px-4 [&_select]:py-3">
        {children}
      </div>
    </label>
  );
}
