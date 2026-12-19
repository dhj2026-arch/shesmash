"use client";

import { useState } from "react";
import { formatChf } from "@/lib/config";
import { getMessages, interpolate, type Locale } from "@/lib/i18n";
import type { Registration } from "@/lib/types";

type Stats = { capacity: number; taken: number; remaining: number };

export function AdminClient({
  lang,
  authed,
  stats,
  rows,
  siteUrl = "",
}: {
  lang: Locale;
  authed: boolean;
  stats?: Stats;
  rows?: Registration[];
  siteUrl?: string;
}) {
  const t = getMessages(lang);
  const a = t.admin;
  const lockup = lang === "en" ? "/print/flyer-lockup-en" : "/print/flyer-lockup";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? a.denied);
      return;
    }
    window.location.reload();
  }

  if (!authed) {
    return (
      <section className="mx-auto max-w-md px-4 py-24">
        <h1 className="display text-5xl text-wine">{a.title}</h1>
        <form onSubmit={login} className="mt-8 space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={a.password}
            className="w-full rounded-2xl border border-wine/15 px-4 py-3"
          />
          {error ? <p className="text-sm text-wine">{error}</p> : null}
          <button className="w-full rounded-full bg-wine py-3 text-pink" type="submit">
            {a.enter}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-5xl text-wine">{a.list}</h1>
          <p className="mt-2 text-muted">
            {interpolate(a.stats, {
              taken: stats?.taken ?? 0,
              capacity: stats?.capacity ?? 0,
              remaining: stats?.remaining ?? 0,
            })}
          </p>
        </div>
        <a href="/api/admin/export" className="rounded-full bg-wine px-5 py-2 text-sm text-pink">
          {a.export}
        </a>
      </div>
      <div className="mt-10 rounded-3xl border border-wine/10 bg-white p-6">
        <h2 className="display text-3xl text-wine not-italic">{a.qrTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{a.qrIntro}</p>
        {siteUrl.includes("localhost") || !siteUrl ? (
          <p className="mt-3 rounded-2xl bg-blush px-4 py-3 text-sm text-wine">
            {interpolate(a.qrLocalhost, { url: siteUrl || "localhost" })}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted">{a.qrPrint}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <QrCard
            title={a.qrHome}
            image={`/api/qr?target=home&lang=${lang}`}
            svg={`/api/qr?target=home&lang=${lang}&format=svg`}
            png={`/api/qr?target=home&lang=${lang}&format=png`}
            svgLabel={a.qrSvg}
            pngLabel={a.qrPng}
          />
          <QrCard
            title={a.qrRegister}
            image={`/api/qr?target=register&lang=${lang}`}
            svg={`/api/qr?target=register&lang=${lang}&format=svg`}
            png={`/api/qr?target=register&lang=${lang}&format=png`}
            svgLabel={a.qrSvg}
            pngLabel={a.qrPng}
          />
          <article className="rounded-2xl bg-blush p-4">
            <p className="section-kicker">{a.qrLockup}</p>
            <a href={`${lockup}.svg`} className="mt-4 block">
              <img src={`${lockup}.svg`} alt="" className="w-full rounded-xl bg-white" />
            </a>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-wine">
              <a href={`${lockup}.svg`} download className="underline underline-offset-4">
                {a.qrSvg}
              </a>
              <a href={`${lockup}.png`} download className="underline underline-offset-4">
                {a.qrPng}
              </a>
            </div>
          </article>
        </div>
      </div>
      <div className="mt-8 overflow-x-auto rounded-3xl border border-wine/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-blush text-wine">
            <tr>
              {a.cols.map((h) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((row) => (
              <tr key={row.id} className="border-t border-wine/10">
                <td className="px-4 py-3">
                  {row.firstName} {row.lastName}
                  {row.club ? <p className="text-xs text-muted">{row.club}</p> : null}
                </td>
                <td className="px-4 py-3">
                  {row.email}
                  <br />
                  {row.phone}
                </td>
                <td className="px-4 py-3">{row.level ? t.register.levels[row.level].label : "—"}</td>
                <td className="px-4 py-3">
                  {[
                    row.training && t.schedule.training,
                    row.doubles && t.schedule.doubles,
                    row.aperitif && t.schedule.aperitif,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {row.doublesPartner ? (
                    <p className="text-xs text-muted">
                      {interpolate(a.with, { name: row.doublesPartner })}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3">{row.photoConsent ? a.photoYes : a.photoNo}</td>
                <td className="px-4 py-3">{formatChf(row.amountChf)}</td>
                <td className="px-4 py-3">{a.statusLabel[row.status] ?? row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function QrCard({
  title,
  image,
  svg,
  png,
  svgLabel,
  pngLabel,
}: {
  title: string;
  image: string;
  svg: string;
  png: string;
  svgLabel: string;
  pngLabel: string;
}) {
  return (
    <article className="rounded-2xl bg-blush p-4">
      <p className="section-kicker">{title}</p>
      <img src={image} alt="" className="mt-4 w-full rounded-xl bg-white p-2" />
      <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-wine">
        <a href={svg} download className="underline underline-offset-4">
          {svgLabel}
        </a>
        <a href={png} download className="underline underline-offset-4">
          {pngLabel}
        </a>
      </div>
    </article>
  );
}
