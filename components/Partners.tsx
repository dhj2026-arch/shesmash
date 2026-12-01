import { formatChf, tournament } from "@/lib/config";
import { getMessages, interpolate, type Locale } from "@/lib/i18n";

export function Partners({ lang }: { lang: Locale }) {
  const mail = tournament.organizer.emails[0];
  const t = getMessages(lang).partners;
  return (
    <section id="partenaires" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="section-kicker">{t.kicker}</p>
        <h2 className="display mt-3 max-w-3xl text-5xl text-wine sm:text-6xl">{t.title}</h2>
        <p className="mt-4 max-w-2xl text-muted">{t.intro}</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {tournament.partnerTiers.map((tier) => {
            const copy = t.tiers[tier.id];
            return (
              <article
                key={tier.id}
                className="flex flex-col rounded-3xl border border-wine/10 bg-cream p-6"
              >
                <p className="section-kicker">{copy.name}</p>
                <p className="display mt-2 text-4xl text-wine not-italic">
                  {interpolate(t.from, { price: formatChf(tier.from) })}
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
                  {copy.perks.map((perk) => (
                    <li key={perk}>· {perk}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
        <a
          href={`mailto:${mail}?subject=${encodeURIComponent(t.mailSubject)}`}
          className="mt-10 inline-block rounded-full bg-wine px-7 py-3 text-sm font-semibold text-pink"
        >
          {t.cta}
        </a>
      </div>
    </section>
  );
}
