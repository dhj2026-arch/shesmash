import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { isRegistrationOpen, tournament } from "@/lib/config";
import { getMessages, interpolate, isLocale } from "@/lib/i18n";
import { getStats } from "@/lib/registrations";
import { hasStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getMessages(lang).meta.registerTitle };
}

export default async function InscriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ annule?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const t = getMessages(lang);
  const stats = await getStats();
  const open = isRegistrationOpen();

  return (
    <section className="shuttle-bg mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="ribbon">{t.register.ribbon}</p>
      <h1 className="display mt-6 text-5xl text-wine sm:text-7xl">{t.register.title}</h1>
      <p className="mt-4 max-w-2xl text-muted">
        {interpolate(t.register.intro, {
          date: t.hero.dateLabel,
          start: tournament.start,
          end: tournament.end,
          venue: tournament.venue.name,
        })}
      </p>
      <aside
        role="note"
        className="mt-6 max-w-2xl rounded-3xl border border-wine/15 bg-blush px-5 py-4 text-wine"
      >
        <p className="section-kicker">{t.register.insuranceTitle}</p>
        <p className="mt-2 text-sm leading-6">{t.register.insurance}</p>
      </aside>

      <div className="mt-10">
        {!open ? (
          <div className="rounded-3xl bg-blush p-8 text-wine">
            <h2 className="display text-4xl">{t.register.closedTitle}</h2>
            <p className="mt-3 text-muted">
              {interpolate(t.register.closedBody, { date: t.hero.dateLabel })}
            </p>
          </div>
        ) : (
          <RegisterForm
            lang={lang}
            remaining={stats.remaining}
            stripeEnabled={hasStripe()}
            cancelled={query.annule === "1"}
          />
        )}
      </div>
    </section>
  );
}
