"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getMessages, localize, type Locale } from "@/lib/i18n";

export function Header({ lang }: { lang: Locale }) {
  const [open, setOpen] = useState(false);
  const t = getMessages(lang).nav;
  const home = localize(lang);
  const links = [
    { href: localize(lang, "/#journee"), label: t.day },
    { href: localize(lang, "/#infos"), label: t.info },
    { href: localize(lang, "/#projet"), label: t.project },
    { href: localize(lang, "/#partenaires"), label: t.partners },
    { href: localize(lang, "/regles"), label: t.rules },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-wine/10 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href={home} className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/brand/logo.svg"
            alt="HerSmash"
            width={56}
            height={56}
            className="h-14 w-14"
            unoptimized
            priority
          />
          <span className="display text-2xl text-wine not-italic sm:text-3xl">HerSmash</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-wine lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-wine-soft">
              {l.label}
            </Link>
          ))}
          <LanguageSwitcher lang={lang} />
          <Link
            href={localize(lang, "/inscription")}
            className="rounded-full bg-wine px-5 py-2 text-pink transition hover:bg-wine-deep"
          >
            {t.register}
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher lang={lang} />
          <button
            type="button"
            className="rounded-full border border-wine/20 px-3 py-2 text-sm font-medium text-wine"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            {open ? t.close : t.menu}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-wine/10 bg-cream px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-wine">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link
              href={localize(lang, "/inscription")}
              onClick={() => setOpen(false)}
              className="rounded-full bg-wine px-5 py-2 text-center text-pink"
            >
              {t.register}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
