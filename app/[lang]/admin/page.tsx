import { notFound } from "next/navigation";
import { AdminClient } from "@/components/AdminClient";
import { isAdmin } from "@/lib/admin";
import { isLocale } from "@/lib/i18n";
import { getStats, listRegistrations } from "@/lib/registrations";

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const ok = await isAdmin();
  if (!ok) return <AdminClient lang={lang} authed={false} />;

  const [rows, stats] = await Promise.all([listRegistrations(), getStats()]);
  const siteUrl = (process.env.QR_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(
    /\/$/,
    "",
  );
  return <AdminClient lang={lang} authed stats={stats} rows={rows} siteUrl={siteUrl} />;
}
