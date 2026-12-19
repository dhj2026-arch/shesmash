import { tournament, type LevelId } from "./config";
import { getMessages, isLocale, type Locale } from "./i18n";
import type { RegistrationInput } from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LEVEL_IDS = new Set<string>(tournament.levelIds);

export function localeFromBody(body: unknown): Locale {
  if (body && typeof body === "object" && isLocale((body as { locale?: unknown }).locale)) {
    return (body as { locale: Locale }).locale;
  }
  return "fr";
}

export function validateRegistration(
  body: unknown,
  lang: Locale = "fr",
): { ok: true; data: RegistrationInput } | { ok: false; error: string } {
  const errors = getMessages(lang).errors;
  if (!body || typeof body !== "object") {
    return { ok: false, error: errors.incomplete };
  }
  const b = body as Record<string, unknown>;
  const firstName = String(b.firstName ?? "").trim();
  const lastName = String(b.lastName ?? "").trim();
  const email = String(b.email ?? "").trim().toLowerCase();
  const phone = String(b.phone ?? "").trim();
  const doubles = Boolean(b.doubles);
  const training = Boolean(b.training);
  const aperitif = Boolean(b.aperitif);
  const photoConsent = Boolean(b.photoConsent);
  const level = doubles ? (String(b.level ?? "") as LevelId) : "";
  const doublesPartner = doubles ? String(b.doublesPartner ?? "").trim() : "";
  const club = String(b.club ?? "").trim();

  if (firstName.length < 2) return { ok: false, error: errors.firstName };
  if (lastName.length < 2) return { ok: false, error: errors.lastName };
  if (!EMAIL.test(email)) return { ok: false, error: errors.email };
  if (phone.replace(/\s/g, "").length < 8) return { ok: false, error: errors.phone };
  if (!doubles && !training && !aperitif) return { ok: false, error: errors.events };
  if (doubles && !LEVEL_IDS.has(level)) return { ok: false, error: errors.level };

  return {
    ok: true,
    data: {
      firstName,
      lastName,
      email,
      phone,
      level,
      doubles,
      doublesPartner,
      training,
      aperitif,
      photoConsent,
      club,
    },
  };
}
