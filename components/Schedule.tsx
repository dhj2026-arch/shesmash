import Link from "next/link";
import { formatChf, tournament } from "@/lib/config";
import { getMessages, interpolate, localize, type Locale } from "@/lib/i18n";

export function Schedule({ lang }: { lang: Locale }) {
  const t = getMessages(lang);
  const s = t.schedule;
  return (
    <section id="journee" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="section-kicker">{s.kicker}</p>
        <h2 className="display mt-3 text-5xl text-wine sm:text-6xl">{s.title}</h2>
        <p className="mt-4 max-w-2xl text-muted">{s.intro}</p>

        <ol className="mt-12 space-y-0">
          {s.items.map((item, i) => (
            <li
              key={item.title}
              className="grid gap-2 border-t border-wine/10 py-6 md:grid-cols-[240px_1fr] md:items-baseline md:gap-x-8"
            >
              <p translate="no" className="display text-2xl text-wine-soft not-italic">
                {String(i + 1).padStart(2, "0")} · {tournament.scheduleTimes[i]}
              </p>
              <div>
                <h3 className="text-xl font-semibold text-wine">{item.title}</h3>
                <p className="mt-1 text-muted">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <PriceCard title={s.singles} price={formatChf(tournament.prices.singles)} note={s.singlesNote} />
          <PriceCard title={s.doubles} price={formatChf(tournament.prices.doubles)} note={s.doublesNote} />
          <PriceCard title={s.aperitif} price={formatChf(tournament.prices.aperitif)} note={s.aperitifNote} />
        </div>
        <p className="mt-6 text-sm text-muted">
          {interpolate(s.footnote, { date: t.hero.dateLabel, time: tournament.start })}
        </p>
        <Link
          href={localize(lang, "/regles")}
          className="mt-6 inline-flex rounded-full bg-pink px-5 py-2.5 font-semibold text-wine transition hover:bg-pink-hot"
        >
          {s.rulesLink}
        </Link>
      </div>
    </section>
  );
}

function PriceCard({ title, price, note }: { title: string; price: string; note: string }) {
  return (
    <div className="rounded-3xl bg-blush p-6">
      <p className="section-kicker">{title}</p>
      <p className="display mt-2 text-4xl text-wine not-italic">{price}</p>
      <p className="mt-2 text-sm text-muted">{note}</p>
    </div>
  );
}
