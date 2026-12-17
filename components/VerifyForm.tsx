"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getMessages, interpolate, localize, type Locale } from "@/lib/i18n";

const RESEND_MS = 60_000;

const DEV_KEY = (id: string) => `hersmash-dev-code:${id}`;

type Props = {
  lang: Locale;
  id: string;
  emailMasked: string;
  sentAt?: string;
};

export function VerifyForm({ lang, id, emailMasked, sentAt }: Props) {
  const t = getMessages(lang);
  const v = t.verify;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(() =>
    sentAt ? new Date(sentAt).getTime() + RESEND_MS : 0,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const stored = sessionStorage.getItem(DEV_KEY(id));
    if (stored) setDevCode(stored);
  }, [id]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const waitSeconds = useMemo(
    () => Math.max(0, Math.ceil((cooldownUntil - now) / 1000)),
    [cooldownUntil, now],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, code, locale: lang }),
      });
      const data = (await res.json()) as { error?: string; url?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || t.register.genericError);
      }
      sessionStorage.removeItem(DEV_KEY(id));
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : t.register.genericError);
      setLoading(false);
    }
  }

  async function onResend() {
    setError(null);
    setResending(true);
    try {
      const res = await fetch("/api/register/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, locale: lang }),
      });
      const data = (await res.json()) as { error?: string; devCode?: string };
      if (!res.ok) {
        throw new Error(data.error || t.register.genericError);
      }
      if (data.devCode) {
        sessionStorage.setItem(DEV_KEY(id), data.devCode);
        setDevCode(data.devCode);
      }
      setCooldownUntil(Date.now() + RESEND_MS);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.register.genericError);
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-6">
      <p className="text-muted">{interpolate(v.sent, { email: emailMasked })}</p>
      {devCode ? (
        <p className="rounded-2xl bg-blush px-4 py-3 text-sm text-wine">
          {interpolate(v.devHint, { code: devCode })}
        </p>
      ) : null}
      <label className="block text-sm font-medium text-wine">
        {v.label}
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          minLength={6}
          maxLength={6}
          className="mt-1.5 w-full rounded-2xl border border-wine/15 bg-white px-4 py-3 tracking-[0.4em] outline-none focus:border-wine"
        />
      </label>
      {error ? <p className="rounded-2xl bg-blush px-4 py-3 text-sm text-wine">{error}</p> : null}
      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="w-full rounded-full bg-wine py-3 text-sm font-semibold text-pink disabled:opacity-50"
      >
        {loading ? v.checking : v.submit}
      </button>
      <div className="flex flex-col items-center gap-3 text-sm">
        <button
          type="button"
          onClick={onResend}
          disabled={resending || waitSeconds > 0}
          className="text-wine underline underline-offset-4 disabled:text-muted disabled:no-underline"
        >
          {waitSeconds > 0 ? interpolate(v.resendIn, { s: waitSeconds }) : v.resend}
        </button>
        <Link href={localize(lang, "/inscription")} className="text-muted underline underline-offset-4">
          {v.wrongEmail}
        </Link>
      </div>
    </form>
  );
}
