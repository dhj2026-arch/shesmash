import { NextResponse } from "next/server";
import { isRegistrationOpen } from "@/lib/config";
import { getMessages } from "@/lib/i18n";
import { mailerConfigured, sendVerificationEmail } from "@/lib/mailer";
import { createUnverifiedRegistration } from "@/lib/registrations";
import { localeFromBody, validateRegistration } from "@/lib/validate";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const lang = localeFromBody(body);
  const errors = getMessages(lang).errors;

  if (!isRegistrationOpen()) {
    return NextResponse.json({ error: errors.closed }, { status: 400 });
  }

  const parsed = validateRegistration(body, lang);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const { registration, code } = await createUnverifiedRegistration(parsed.data);
    await sendVerificationEmail(registration.email, code, lang);
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
    return NextResponse.json({
      url: `${origin}/${lang}/inscription/verifier?id=${registration.id}`,
      id: registration.id,
      ...(!mailerConfigured() ? { devCode: code } : {}),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: errors.server }, { status: 500 });
  }
}
