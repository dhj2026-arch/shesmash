import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const DARK = "#5A0F2D";
const LIGHT = "#FFFFFF";
const CREAM = "#FFF9FB";
const PINK = "#FEB3C8";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "print");

function siteBase() {
  const fromArg = process.argv.find((a) => a.startsWith("http://") || a.startsWith("https://"));
  const raw = fromArg || process.env.QR_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

function qrOptions(type) {
  return {
    type,
    errorCorrectionLevel: "H",
    margin: 2,
    color: { dark: DARK, light: LIGHT },
  };
}

function extractQrGraphic(svg) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 37 37";
  const inner = svg
    .replace(/<\?xml[^>]*>/, "")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();
  const [, , w, h] = viewBox.split(/\s+/).map(Number);
  return { viewBox, inner, size: Math.max(w || 37, h || 37) };
}

const lockupCopy = {
  fr: {
    headline: "Scannez pour vous inscrire",
    sub: "Scan to register",
    date: "14.03.2027 · Vieux-Moulin",
  },
  en: {
    headline: "Scan to register",
    sub: "Badminton day for girls and women",
    date: "Sunday 14 March 2027 · Vieux-Moulin, Lausanne",
  },
};

function lockupSvg(qrSvg, url, copy) {
  const { inner, size } = extractQrGraphic(qrSvg);
  const canvasW = 1000;
  const canvasH = 1380;
  const qrBox = 720;
  const scale = qrBox / size;
  const qrX = (canvasW - qrBox) / 2;
  const qrY = 210;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}">
  <rect width="${canvasW}" height="${canvasH}" fill="${CREAM}"/>
  <rect x="40" y="40" width="${canvasW - 80}" height="${canvasH - 80}" fill="${LIGHT}" rx="36"/>
  <rect x="40" y="40" width="${canvasW - 80}" height="18" fill="${PINK}"/>
  <text x="500" y="130" text-anchor="middle" font-family="Arial Black, Helvetica, sans-serif" font-size="64" font-style="italic" fill="${DARK}" letter-spacing="4">HERSMASH</text>
  <text x="500" y="172" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="${DARK}" letter-spacing="6">LAUSANNE 2027</text>
  <g transform="translate(${qrX} ${qrY}) scale(${scale})">${inner}</g>
  <text x="500" y="1008" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="${DARK}">${escapeXml(copy.headline)}</text>
  <text x="500" y="1048" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="${DARK}">${escapeXml(copy.sub)}</text>
  <text x="500" y="1108" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="${DARK}">${escapeXml(copy.date)}</text>
  <text x="500" y="1288" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="16" fill="${DARK}">${escapeXml(url)}</text>
</svg>
`;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function writePair(name, url) {
  const svg = await QRCode.toString(url, qrOptions("svg"));
  const pngPath = join(outDir, `${name}.png`);
  await writeFile(join(outDir, `${name}.svg`), svg);
  await QRCode.toFile(pngPath, url, { ...qrOptions("png"), width: 2048 });
  return svg;
}

const base = siteBase();
const urls = {
  fr: `${base}/fr`,
  en: `${base}/en`,
  "inscription-fr": `${base}/fr/inscription`,
  "inscription-en": `${base}/en/inscription`,
};

await mkdir(outDir, { recursive: true });
const frSvg = await writePair("qr-fr", urls.fr);
const enSvg = await writePair("qr-en", urls.en);
await writePair("qr-inscription-fr", urls["inscription-fr"]);
await writePair("qr-inscription-en", urls["inscription-en"]);
await writeFile(join(outDir, "flyer-lockup.svg"), lockupSvg(frSvg, urls.fr, lockupCopy.fr));
await writeFile(join(outDir, "flyer-lockup-en.svg"), lockupSvg(enSvg, urls.en, lockupCopy.en));
await writeFile(
  join(outDir, "urls.txt"),
  Object.entries(urls)
    .map(([k, v]) => `${k}\t${v}`)
    .join("\n") + "\n",
);

console.log(`QR codes written to public/print/ for ${base}`);
for (const [k, v] of Object.entries(urls)) console.log(`  ${k}: ${v}`);
