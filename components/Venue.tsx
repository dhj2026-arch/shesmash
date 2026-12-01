import { tournament } from "@/lib/config";
import { getMessages, interpolate, type Locale } from "@/lib/i18n";

export function Venue({ lang }: { lang: Locale }) {
  const v = tournament.venue;
  const t = getMessages(lang).venue;
  return (
    <section id="infos" className="scroll-mt-24 bg-wine text-pink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="section-kicker text-pink/70">{t.kicker}</p>
          <h2 className="display mt-3 text-5xl text-white sm:text-6xl">{v.name}</h2>
          <p className="mt-4 text-lg text-pink/90">
            {v.address}
            <br />
            {v.city}
          </p>
          <ul className="mt-8 space-y-4 text-sm leading-6 text-pink/85">
            <li>
              <strong className="text-white">{t.transport}</strong> {t.bus}
            </li>
            <li>
              <strong className="text-white">{t.parking}</strong> {t.parkingText}
            </li>
            <li>
              <strong className="text-white">{t.accessibility}</strong> {t.accessibilityText}
            </li>
            <li>
              <strong className="text-white">{t.capacity}</strong>{" "}
              {interpolate(t.capacityText, { n: tournament.capacity })}
            </li>
          </ul>
          <a
            href={v.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block rounded-full bg-pink px-6 py-3 text-sm font-semibold text-wine"
          >
            {t.maps}
          </a>
        </div>
        <div className="overflow-hidden rounded-3xl border border-pink/25 bg-white">
          <iframe
            title={t.mapTitle}
            src={v.mapsEmbed}
            className="h-[360px] w-full lg:min-h-[420px]"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
