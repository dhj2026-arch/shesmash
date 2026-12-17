import { NextResponse } from "next/server";
import { getMessages } from "@/lib/i18n";
import { verifyEmailCode } from "@/lib/registrations";
import { localeFromBody } from "@/lib/validate";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const lang = localeFromBody(body);
  const errors = getMessages(lang).errors;
  const payload = body && typeof body === "object" ? (body as { id?: unknown; code?: unknown }) : {};
  const id = String(payload.id ?? "");
  const code = String(payload.code ?? "");

  if (!id) {
    return NextResponse.json({ error: errors.incomplete }, { status: 400 });
  }

  const result = await verifyEmailCode(id, code);
  if (!result.ok) {
    const map: Record<typeof result.error, string> = {
      missing: errors.incomplete,
      wrong: errors.codeWrong,
      expired: errors.codeExpired,
      locked: errors.codeLocked,
      full: errors.full,
    };
    const status = result.error === "full" ? 409 : 400;
    return NextResponse.json({ error: map[result.error] }, { status });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  return NextResponse.json({
    url: `${origin}/${lang}/merci?id=${result.registration.id}`,
  });
}
