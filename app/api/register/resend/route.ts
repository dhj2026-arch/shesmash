import { NextResponse } from "next/server";
import { getMessages } from "@/lib/i18n";
import { mailerConfigured, sendVerificationEmail } from "@/lib/mailer";
import { resendEmailCode } from "@/lib/registrations";
import { localeFromBody } from "@/lib/validate";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const lang = localeFromBody(body);
  const errors = getMessages(lang).errors;
  const id = body && typeof body === "object" ? String((body as { id?: unknown }).id ?? "") : "";

  if (!id) {
    return NextResponse.json({ error: errors.incomplete }, { status: 400 });
  }

  const result = await resendEmailCode(id);
  if (!result.ok) {
    const map = {
      missing: errors.incomplete,
      wait: errors.codeResendWait,
      max: errors.codeResendMax,
    } as const;
    return NextResponse.json({ error: map[result.error] }, { status: 400 });
  }

  await sendVerificationEmail(result.registration.email, result.code, lang);
  return NextResponse.json({
    ok: true,
    ...(!mailerConfigured() ? { devCode: result.code } : {}),
  });
}
