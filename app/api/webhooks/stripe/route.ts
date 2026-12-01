import { NextResponse } from "next/server";
import { updateRegistration } from "@/lib/registrations";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe n’est pas configuré." }, { status: 501 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Signature manquante." }, { status: 400 });
  }

  const payload = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const registrationId = session.metadata?.registrationId ?? session.client_reference_id;
    if (registrationId) {
      await updateRegistration(registrationId, {
        status: "paid",
        paidAt: new Date().toISOString(),
        stripeSessionId: session.id,
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const registrationId = session.metadata?.registrationId ?? session.client_reference_id;
    if (registrationId) {
      await updateRegistration(registrationId, { status: "cancelled" });
    }
  }

  return NextResponse.json({ received: true });
}
