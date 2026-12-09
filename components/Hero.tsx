import Image from "next/image";
import Link from "next/link";
import { tournament } from "@/lib/config";
import { getMessages, localize, type Locale } from "@/lib/i18n";

export function Hero({ lang }: { lang: Locale }) {
  const t = getMessages(lang).hero;
  return (
    <section className="shuttle-bg relative overflow-hidden border-b border-wine/10">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div>
          <p className="ribbon">{t.ribbon}</p>
          <h1 className="display mt-6 text-[4.4rem] leading-[0.82] text-wine sm:text-[6.5rem] lg:text-[7.4rem]">
            <span className="text-pink-hot">Her</span>
            <br />
            Smash
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">{t.subtitle}</p>
          <dl className="mt-8 grid max-w-lg grid-cols-2 gap-4 text-wine">
            <div className="rounded-2xl bg-white/70 p-4 shadow-[0_10px_40px_-24px_rgba(90,15,45,0.45)]">
              <dt className="section-kicker">{t.when}</dt>
              <dd className="mt-1 font-semibold">{t.dateLabel}</dd>
              <dd className="text-sm text-muted">
                {tournament.start} – {tournament.end}
              </dd>
            </div>
            <div className="rounded-2xl bg-white/70 p-4 shadow-[0_10px_40px_-24px_rgba(90,15,45,0.45)]">
              <dt className="section-kicker">{t.where}</dt>
              <dd className="mt-1 font-semibold">{t.venueShort}</dd>
              <dd className="text-sm text-muted">1018 Lausanne</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={localize(lang, "/inscription")}
              className="rounded-full bg-wine px-7 py-3 text-sm font-semibold tracking-wide text-pink uppercase transition hover:bg-wine-deep"
            >
              {t.cta}
            </Link>
            <Link
              href={localize(lang, "/#journee")}
              className="text-sm font-medium text-wine underline underline-offset-4"
            >
              {t.programme}
            </Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-md">
          <div className="absolute inset-8 rounded-full bg-pink/50 blur-3xl" />
          <Image
            src="/brand/logo.svg"
            alt={t.logoAlt}
            width={640}
            height={640}
            className="relative mx-auto h-auto w-full drop-shadow-[0_24px_40px_rgba(90,15,45,0.18)]"
            unoptimized
            priority
          />
        </div>
      </div>
    </section>
  );
}
