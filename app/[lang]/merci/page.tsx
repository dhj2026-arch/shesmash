import Link from "next/link";
import { notFound } from "next/navigation";
import { tournament } from "@/lib/config";
import { getMessages, isLocale, localize } from "@/lib/i18n";
import { findById, findByStripeSession, updateRegistration } from "@/lib/registrations";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function MerciPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ session_id?: string; demo?: string; id?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const t = getMessages(lang);
  let status: "paid" | "demo" | "pending" = "pending";
  let name = "";

  if (query.demo === "1" && query.id) {
    const reg = await findById(query.id);
    if (reg) {
      status = "demo";
      name = reg.firstName;
    }
  } else if (query.session_id) {
    const stripe = getStripe();
    let reg = await findByStripeSession(query.session_id);
    if (stripe) {
      const session = await stripe.checkout.sessions.retrieve(query.session_id);
      if (session.payment_status === "paid" && session.metadata?.registrationId) {
        await updateRegistration(session.metadata.registrationId, {
          status: "paid",
          paidAt: new Date().toISOString(),
          stripeSessionId: session.id,
        });
        reg = await findById(session.metadata.registrationId);
        status = "paid";
      }
    }
    if (reg) name = reg.firstName;
  }

  const body =
    status === "demo" ? t.thanks.demo : status === "paid" ? t.thanks.paid : t.thanks.pending;

  return (
    <section className="shuttle-bg mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="ribbon">{t.thanks.ribbon}</p>
      <h1 className="display mt-6 text-6xl text-wine sm:text-8xl">
        {t.thanks.title}
        {name ? `, ${name}` : ""}
      </h1>
      <p className="mt-6 text-lg text-muted">{body}</p>
      <p className="mt-4 text-sm text-muted">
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
