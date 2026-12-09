import { NextResponse } from "next/server";
import QRCode from "qrcode";

const DARK = "#5A0F2D";
const LIGHT = "#FFFFFF";

function siteBase(request: Request) {
  const configured = process.env.QR_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  return new URL(request.url).origin;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "en" ? "en" : "fr";
  const target = searchParams.get("target") === "register" ? "register" : "home";
  const format = searchParams.get("format") === "png" ? "png" : "svg";
  const base = siteBase(request);
  const url = target === "register" ? `${base}/${lang}/inscription` : base;

  if (format === "png") {
    const png = await QRCode.toBuffer(url, {
      type: "png",
      errorCorrectionLevel: "H",
      margin: 2,
      width: 2048,
      color: { dark: DARK, light: LIGHT },
    });
    return new NextResponse(png, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="hersmash-${target}-${lang}.png"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin: 2,
    color: { dark: DARK, light: LIGHT },
  });
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="hersmash-${target}-${lang}.svg"`,
      "Cache-Control": "no-store",
    },
  });
}
