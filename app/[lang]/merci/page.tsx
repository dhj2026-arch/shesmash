import Link from "next/link";
import { notFound } from "next/navigation";
import { formatChf, tournament } from "@/lib/config";
import { getMessages, isLocale, localize } from "@/lib/i18n";
import { findById } from "@/lib/registrations";

export const dynamic = "force-dynamic";

export default async function MerciPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ id?: string; demo?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const t = getMessages(lang);
  const id = query.id;
  const reg = id ? await findById(id) : null;
  const name = reg?.firstName ?? "";
  const amount = reg ? formatChf(reg.amountChf) : null;

  return (
    <section className="shuttle-bg mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="ribbon">{t.thanks.ribbon}</p>
      <h1 className="display mt-6 text-6xl text-wine sm:text-8xl">
        {t.thanks.title}
        {name ? `, ${name}` : ""}
      </h1>
      <p className="mt-6 text-lg text-muted">{t.thanks.body}</p>
      {amount ? (
        <div className="mx-auto mt-10 max-w-md rounded-3xl bg-blush px-6 py-8 text-wine">
          <p className="section-kicker">{t.thanks.amountLabel}</p>
          <p className="display mt-3 text-5xl not-italic sm:text-6xl">{amount}</p>
          <p className="mt-4 text-sm leading-6 text-muted">{t.thanks.payHint}</p>
        </div>
      ) : null}
      <p className="mt-8 text-sm text-muted">
        {tournament.venue.name} · {tournament.venue.address}, {tournament.venue.city}
      </p>
      <Link
        href={localize(lang)}
        className="mt-10 inline-block rounded-full bg-wine px-7 py-3 text-sm font-semibold text-pink"
      >
        {t.thanks.back}
      </Link>
    </section>
  );
}
