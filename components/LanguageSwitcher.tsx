"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

export function LanguageSwitcher({ lang }: { lang: Locale }) {
  const pathname = usePathname() || "/";
  const rest = pathname.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";

  return (
    <div translate="no" className="flex items-center gap-1 rounded-full border border-wine/15 px-1.5 py-1 text-xs font-semibold tracking-wide">
      {locales.map((l) => {
        const href = rest === "/" ? `/${l}` : `/${l}${rest}`;
        const active = l === lang;
        return (
          <Link
            key={l}
            href={href}
            hrefLang={l}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-2 py-0.5 ${
              active ? "bg-wine text-pink" : "text-muted hover:text-wine"
            }`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
