import { NextResponse } from "next/server";
import { isRegistrationOpen } from "@/lib/config";
import { getMessages } from "@/lib/i18n";
import { createRegistration } from "@/lib/registrations";
import { createCheckoutSession, hasStripe } from "@/lib/stripe";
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
    const demo = !hasStripe();
    const registration = await createRegistration(parsed.data, demo ? "demo" : "pending");

    if (demo) {
      const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
      return NextResponse.json({
        url: `${origin}/${lang}/merci?demo=1&id=${registration.id}`,
      });
    }

    const session = await createCheckoutSession(registration, lang);
    if (!session?.url) {
      return NextResponse.json({ error: errors.payment }, { status: 500 });
    }

    const { updateRegistration } = await import("@/lib/registrations");
    await updateRegistration(registration.id, { stripeSessionId: session.id });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    if (err instanceof Error && err.message === "COMPLET") {
      return NextResponse.json({ error: errors.full }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: errors.server }, { status: 500 });
  }
}
