import { Hero } from "@/components/Hero";
import { Partners } from "@/components/Partners";
import { Project } from "@/components/Project";
import { Schedule } from "@/components/Schedule";
import { Venue } from "@/components/Venue";
import { isLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <Hero lang={lang} />
      <Schedule lang={lang} />
      <Venue lang={lang} />
      <Project lang={lang} />
      <Partners lang={lang} />
    </>
  );
}
