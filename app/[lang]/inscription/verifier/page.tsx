import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { VerifyForm } from "@/components/VerifyForm";
import { maskEmail } from "@/lib/emailCode";
import { getMessages, isLocale, localize } from "@/lib/i18n";
import { findById } from "@/lib/registrations";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getMessages(lang).meta.verifyTitle };
}

export default async function VerifyPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ id?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { id } = await searchParams;
  const t = getMessages(lang);
  const registration = id ? await findById(id) : null;

  if (registration && (registration.status === "confirmed" || registration.status === "paid" || registration.status === "demo")) {
    redirect(localize(lang, `/merci?id=${registration.id}`));
  }

  if (!registration || registration.status !== "unverified") {
    return (
      <section className="shuttle-bg mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="ribbon">{t.verify.ribbon}</p>
        <h1 className="display mt-6 text-5xl text-wine sm:text-7xl">{t.verify.title}</h1>
        <p className="mt-6 text-muted">{t.verify.missing}</p>
        <Link
          href={localize(lang, "/inscription")}
          className="mt-10 inline-block rounded-full bg-wine px-7 py-3 text-sm font-semibold text-pink"
        >
          {t.verify.wrongEmail}
        </Link>
      </section>
    );
  }

  return (
    <section className="shuttle-bg mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="ribbon">{t.verify.ribbon}</p>
      <h1 className="display mt-6 text-5xl text-wine sm:text-7xl">{t.verify.title}</h1>
      <div className="mt-10">
        <VerifyForm
          lang={lang}
          id={registration.id}
          emailMasked={maskEmail(registration.email)}
          sentAt={registration.codeSentAt}
        />
      </div>
    </section>
  );
}
