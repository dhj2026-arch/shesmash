// Unused while payment is onsite (cash or TWINT). Kept for a possible later checkout.
import Stripe from "stripe";
import { tournament } from "./config";
import { getMessages, type Locale } from "./i18n";
import { lineItems } from "./pricing";
import type { Registration } from "./types";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export function hasStripe() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export async function createCheckoutSession(registration: Registration, lang: Locale = "fr") {
  const stripe = getStripe();
  if (!stripe) return null;

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const items = lineItems(registration, lang);
  const dateLabel = getMessages(lang).hero.dateLabel;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale: lang,
    currency: "chf",
    customer_email: registration.email,
    client_reference_id: registration.id,
    success_url: `${origin}/${lang}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${lang}/inscription?annule=1`,
    payment_method_types: ["card", "twint"],
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "chf",
        unit_amount: item.amount * 100,
        product_data: {
          name: `${tournament.name} — ${item.label}`,
          description: `${registration.firstName} ${registration.lastName} · ${dateLabel}`,
        },
      },
    })),
    metadata: {
      registrationId: registration.id,
      locale: lang,
    },
  });

  return session;
}
