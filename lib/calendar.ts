import { formatChf, tournament } from "./config";
import { getMessages, interpolate, type Locale } from "./i18n";
import type { Registration } from "./types";

const UID = "hersmash-2027@hersmash.vercel.app";
const GEO = "46.5342;6.62792";

export function siteOrigin() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv && !fromEnv.includes("localhost")) return fromEnv;
  return "https://hersmash.vercel.app";
}

export function venueLine() {
  return `${tournament.venue.name}, ${tournament.venue.address}, ${tournament.venue.city}`;
}

function clockToIcs(clock: string) {
  const match = clock.match(/^(\d{2})h(\d{2})$/);
  if (!match) throw new Error(`Unexpected clock format: ${clock}`);
  return `${match[1]}${match[2]}00`;
}

function icsLocalStamp(dateISO: string, clock: string) {
  return `${dateISO.replace(/-/g, "")}T${clockToIcs(clock)}`;
}

function icsUtcNow() {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function foldLine(line: string) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const decoder = new TextDecoder();
  const chunks: string[] = [];
  let i = 0;
  let limit = 75;
  while (i < bytes.length) {
    let end = Math.min(i + limit, bytes.length);
    while (end > i && (bytes[end] & 0b1100_0000) === 0b1000_0000) end -= 1;
    chunks.push(decoder.decode(bytes.slice(i, end)));
    i = end;
    limit = 74;
  }
  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`)).join("\r\n");
}

export function entryLines(registration: Registration, lang: Locale) {
  const t = getMessages(lang);
  const lines: string[] = [];
  if (registration.doubles) {
    const level = registration.level ? t.register.levels[registration.level].label : "";
    lines.push(level ? `${t.schedule.doubles} (${level})` : t.schedule.doubles);
    if (registration.doublesPartner) {
      lines.push(interpolate(t.admin.with, { name: registration.doublesPartner }));
    }
  }
  if (registration.training) lines.push(t.schedule.training);
  if (registration.aperitif) lines.push(t.schedule.aperitif);
  return lines;
}

export function eventDescription(lang: Locale, registration?: Registration) {
  const t = getMessages(lang);
  const base = interpolate(t.calendar.description, {
    date: t.hero.dateLabel,
    start: tournament.start,
    end: tournament.end,
    venue: tournament.venue.name,
    address: tournament.venue.address,
    city: tournament.venue.city,
    url: siteOrigin(),
  });
  if (!registration) return base;
  const extras = [
    ...entryLines(registration, lang),
    interpolate(t.thanks.mail.amount, { amount: formatChf(registration.amountChf) }),
  ];
  return [base, "", extras.join("\n")].join("\n");
}

export function buildIcs(options: { lang: Locale; registration?: Registration }) {
  const t = getMessages(options.lang);
  const tz = tournament.timezone;
  const dtStart = icsLocalStamp(tournament.dateISO, tournament.start);
  const dtEnd = icsLocalStamp(tournament.dateISO, tournament.end);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HerSmash//HerSmash 2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    `TZID:${tz}`,
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${UID}`,
    `DTSTAMP:${icsUtcNow()}`,
    `DTSTART;TZID=${tz}:${dtStart}`,
    `DTEND;TZID=${tz}:${dtEnd}`,
    `SUMMARY:${icsEscape(t.calendar.summary)}`,
    `LOCATION:${icsEscape(venueLine())}`,
    `DESCRIPTION:${icsEscape(eventDescription(options.lang, options.registration))}`,
    `URL:${siteOrigin()}`,
    `GEO:${GEO}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

export function googleCalendarUrl(lang: Locale, registration?: Registration) {
  const t = getMessages(lang);
  const start = icsLocalStamp(tournament.dateISO, tournament.start);
  const end = icsLocalStamp(tournament.dateISO, tournament.end);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: t.calendar.summary,
    dates: `${start}/${end}`,
    ctz: tournament.timezone,
    details: eventDescription(lang, registration),
    location: venueLine(),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
