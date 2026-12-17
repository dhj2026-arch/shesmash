import nodemailer from "nodemailer";
import { tournament } from "./config";
import { getMessages, type Locale } from "./i18n";

export function mailerConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendVerificationEmail(to: string, code: string, lang: Locale) {
  if (!mailerConfigured()) {
    console.info(`[HerSmash] verification code for ${to}: ${code}`);
    return { delivered: false };
  }

  const t = getMessages(lang).verify.email;
  const from = process.env.SMTP_FROM || `HerSmash <${process.env.SMTP_USER}>`;
  const contact = tournament.organizer.emails[0];
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transport.sendMail({
    from,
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
