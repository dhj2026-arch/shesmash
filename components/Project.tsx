import { getMessages, type Locale } from "@/lib/i18n";

export function Project({ lang }: { lang: Locale }) {
  const t = getMessages(lang).project;
  return (
    <section id="projet" className="scroll-mt-24 bg-blush">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="section-kicker">{t.kicker}</p>
        <h2 className="display mt-3 max-w-3xl text-5xl text-wine sm:text-6xl">{t.title}</h2>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <article className="rounded-3xl bg-white p-8 shadow-[0_20px_60px_-40px_rgba(90,15,45,0.5)]">
            <h3 className="display text-3xl text-wine not-italic">{t.factsTitle}</h3>
            <p className="mt-4 leading-7 text-muted">{t.facts}</p>
          </article>
          <article className="rounded-3xl bg-white p-8 shadow-[0_20px_60px_-40px_rgba(90,15,45,0.5)]">
            <h3 className="display text-3xl text-wine not-italic">{t.ambitionTitle}</h3>
            <p className="mt-4 leading-7 text-muted">{t.ambition}</p>
          </article>
        </div>
        <p className="display mt-12 text-center text-3xl text-wine sm:text-4xl">{t.tagline}</p>
      </div>
    </section>
  );
}
