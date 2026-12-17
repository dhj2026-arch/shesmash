import { createHmac, randomInt, timingSafeEqual } from "crypto";

export const CODE_TTL_MS = 15 * 60 * 1000;
export const CODE_MAX_ATTEMPTS = 5;
export const CODE_MAX_SENDS = 3;
export const CODE_RESEND_MS = 60 * 1000;

function secret() {
  return process.env.EMAIL_CODE_SECRET || process.env.ADMIN_PASSWORD || "hersmash-dev-code";
}

export function generateEmailCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailCode(id: string, code: string) {
  return createHmac("sha256", secret()).update(`${id}:${code}`).digest("hex");
}

export function emailCodeMatches(id: string, code: string, hash: string) {
  const expected = Buffer.from(hashEmailCode(id, code), "hex");
  const actual = Buffer.from(hash, "hex");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function normalizeEmailCode(value: unknown) {
  return String(value ?? "").replace(/\D/g, "").slice(0, 6);
}

export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}
