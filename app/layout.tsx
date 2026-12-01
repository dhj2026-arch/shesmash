import type { Metadata } from "next";
import { headers } from "next/headers";
import { Barlow_Condensed, Outfit } from "next/font/google";
import { defaultLocale, isLocale } from "@/lib/i18n";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-display-loaded",
});

const body = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body-loaded",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "SheSmash",
    template: "%s · SheSmash",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerLocale = (await headers()).get("x-shesmash-locale");
  const lang = isLocale(headerLocale) ? headerLocale : defaultLocale;
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} antialiased`}>{children}</body>
    </html>
  );
}
