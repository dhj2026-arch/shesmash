import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SetHtmlLang } from "@/components/SetHtmlLang";
import { getMessages, isLocale, locales, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang);
  return {
    title: { absolute: t.meta.title, template: `%s · HerSmash` },
    description: t.meta.description,
    alternates: {
      languages: { fr: "/fr", en: "/en" },
    },
    openGraph: {
      title: "HerSmash Lausanne 2027",
      description: t.project.tagline,
      locale: lang === "en" ? "en_GB" : "fr_CH",
      type: "website",
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;

  return (
    <>
      <SetHtmlLang lang={locale} />
      <Header lang={locale} />
      <main>{children}</main>
      <Footer lang={locale} />
    </>
  );
}
