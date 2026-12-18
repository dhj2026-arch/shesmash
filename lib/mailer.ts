import nodemailer from "nodemailer";
import { buildIcs, entryLines, googleCalendarUrl, venueLine } from "./calendar";
import { formatChf, tournament } from "./config";
import { getMessages, interpolate, type Locale } from "./i18n";
import type { Registration } from "./types";

export function mailerConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function fromAddress() {
  return process.env.SMTP_FROM || `HerSmash <${process.env.SMTP_USER}>`;
}

function smtpTransport() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendVerificationEmail(to: string, code: string, lang: Locale) {
  if (!mailerConfigured()) {
    console.info(`[HerSmash] verification code for ${to}: ${code}`);
    return { delivered: false };
  }

  const t = getMessages(lang).verify.email;
  const contact = tournament.organizer.emails[0];

  await smtpTransport().sendMail({
    from: fromAddress(),
    to,
    subject: t.subject.replace("{code}", code),
    text: [
      t.hello,
      "",
      t.body.replace("{code}", code),
      t.expiry,
      "",
      t.ignore,
      "",
      `HerSmash · ${tournament.organizer.name}`,
      contact,
    ].join("\n"),
  });

  return { delivered: true };
}

export async function sendConfirmationEmail(registration: Registration, lang: Locale) {
  if (!mailerConfigured()) {
    console.info(`[HerSmash] confirmation email skipped (no SMTP) for ${registration.email}`);
    return { delivered: false };
  }

  const t = getMessages(lang);
  const mail = t.thanks.mail;
  const hello = interpolate(mail.hello, { name: registration.firstName });
  const when = interpolate(mail.when, {
    date: t.hero.dateLabel,
    start: tournament.start,
    end: tournament.end,
  });
  const where = venueLine();
  const amount = interpolate(mail.amount, { amount: formatChf(registration.amountChf) });
  const google = googleCalendarUrl(lang, registration);
  const items = entryLines(registration, lang);
  const signoff = interpolate(mail.signoff, { org: tournament.organizer.name });
  const ics = buildIcs({ lang, registration });

  const text = [
    hello,
    "",
    mail.intro,
    "",
    `${mail.whenLabel} : ${when}`,
    `${mail.whereLabel} : ${where}`,
    tournament.venue.mapsUrl,
    "",
    items.length ? `${mail.entry} :` : null,
    ...items.map((line) => `• ${line}`),
    items.length ? "" : null,
    amount,
    "",
    mail.calendar,
    google,
    mail.calendarIcs,
    "",
    mail.bye,
    "",
    signoff,
    tournament.organizer.emails[0],
  ]
    .filter((line) => line !== null)
    .join("\n");

  const itemHtml = items
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");

  const html = `
    <div style="font-family:Georgia,serif;color:#3a081c;line-height:1.55;max-width:560px">
      <p>${escapeHtml(hello)}</p>
      <p>${escapeHtml(mail.intro)}</p>
      <p>
        <strong>${escapeHtml(mail.whenLabel)}</strong><br />
        ${escapeHtml(when)}
      </p>
      <p>
        <strong>${escapeHtml(mail.whereLabel)}</strong><br />
        ${escapeHtml(where)}<br />
        <a href="${escapeHtml(tournament.venue.mapsUrl)}" style="color:#5a0f2d">${escapeHtml(mail.maps)}</a>
      </p>
      ${
        items.length
          ? `<p><strong>${escapeHtml(mail.entry)}</strong></p><ul>${itemHtml}</ul>`
          : ""
      }
      <p>${escapeHtml(amount)}</p>
      <p>${escapeHtml(mail.calendar)}</p>
      <p>
        <a href="${escapeHtml(google)}"
          style="background:#5a0f2d;color:#feb3c8;padding:12px 22px;border-radius:999px;text-decoration:none;display:inline-block;font-weight:600">
          ${escapeHtml(mail.calendarGoogle)}
        </a>
      </p>
      <p style="color:#7a5362;font-size:14px">${escapeHtml(mail.calendarIcs)}</p>
      <p>${escapeHtml(mail.bye)}</p>
      <p style="color:#7a5362;font-size:14px">${escapeHtml(signoff)}<br />${escapeHtml(tournament.organizer.emails[0])}</p>
    </div>
  `;

  await smtpTransport().sendMail({
    from: fromAddress(),
    to: registration.email,
    subject: mail.subject,
    text,
    html,
    icalEvent: {
      method: "PUBLISH",
      filename: "hersmash-2027.ics",
      content: ics,
    },
  });

  return { delivered: true };
}
