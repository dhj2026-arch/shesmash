import Link from "next/link";
import { tournament } from "@/lib/config";
import { getMessages, localize, type Locale } from "@/lib/i18n";

export function Footer({ lang }: { lang: Locale }) {
  const o = tournament.organizer;
  const t = getMessages(lang);
  return (
    <footer className="bg-wine-deep text-pink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <p className="display text-4xl text-white not-italic">HerSmash</p>
          <p className="mt-2 max-w-xs text-sm text-pink/80">{t.project.tagline}</p>
        </div>
        <div className="text-sm leading-7 text-pink/90">
          <p className="section-kicker text-pink/70">{t.footer.organisation}</p>
          <p className="mt-2 font-medium text-white">{o.name}</p>
          <p>{o.clubAddress}</p>
          {o.phones.map((p) => (
            <p key={p}>
              <a href={`tel:${p.replace(/\s/g, "")}`}>{p}</a>
            </p>
          ))}
        </div>
        <div className="text-sm leading-7">
          <p className="section-kicker text-pink/70">{t.footer.contact}</p>
          <div className="mt-2">
            {o.emails.map((e) => (
              <p key={e}>
                <a className="underline decoration-pink/40 underline-offset-4" href={`mailto:${e}`}>
                  {e}
                </a>
              </p>
            ))}
            <p>
              <a href={o.web} target="_blank" rel="noreferrer">
                badmintonlausanne.ch
              </a>
            </p>
            <p>
              <a href={o.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            </p>
            <p className="mt-4">
              <Link href={localize(lang, "/admin")} className="text-pink/50 hover:text-pink">
                {t.nav.orgSpace}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
