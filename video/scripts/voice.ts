// Generates the narration with Microsoft Edge neural voices (macOS only: uses afconvert).
// Usage: node scripts/voice.ts [fr|en]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { script, voices, type Lang } from "../src/script.ts";

const root = join(import.meta.dirname, "..");
const RATE = 48000;

type Wav = { rate: number; fmtOffset: number; dataOffset: number; dataSize: number; buf: Buffer };

function readWav(path: string): Wav {
  const buf = readFileSync(path);
  let pos = 12;
  let fmtOffset = -1;
  while (pos < buf.length) {
    const id = buf.toString("ascii", pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === "fmt ") fmtOffset = pos + 8;
    if (id === "data") return { rate: buf.readUInt32LE(fmtOffset + 4), fmtOffset, dataOffset: pos + 8, dataSize: size, buf };
    pos += 8 + size + (size % 2);
  }
  throw new Error(`No data chunk in ${path}`);
}

// Relabelling the sample rate plays the audio faster, raising pitch and formants together.
function relabelRate(path: string, factor: number) {
  const wav = readWav(path);
  const rate = Math.round(wav.rate * factor);
  const blockAlign = wav.buf.readUInt16LE(wav.fmtOffset + 12);
  wav.buf.writeUInt32LE(rate, wav.fmtOffset + 4);
  wav.buf.writeUInt32LE(rate * blockAlign, wav.fmtOffset + 8);
  writeFileSync(path, wav.buf);
}

async function synth(lang: Lang) {
  const cfg = voices[lang];
  const outDir = join(root, "public", "voice", lang);
  mkdirSync(outDir, { recursive: true });
  const timeline: Record<string, { file: string; duration: number; words: [number, number][] }[]> = {};

  for (const scene of script[lang]) {
    timeline[scene.id] = [];
    for (const [i, line] of scene.lines.entries()) {
      const tmp = mkdtempSync(join(tmpdir(), "plume-"));
      for (let attempt = 1; ; attempt++) {
        const tts = new MsEdgeTTS();
        try {
          await tts.setMetadata(cfg.voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
          await tts.toFile(tmp, line.say ?? line.text, {
            ...(cfg.pitch && { pitch: cfg.pitch }),
            ...(cfg.rate && { rate: cfg.rate }),
          });
          break;
        } catch (error) {
          if (attempt === 5) throw error;
          console.warn(`retry ${scene.id}-${i}:`, (error as Error).message);
          await new Promise((r) => setTimeout(r, 3000 * attempt));
        } finally {
          tts.close();
        }
      }

      const raw = join(tmp, "raw.wav");
      execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16@24000", join(tmp, "audio.mp3"), raw]);
      if (cfg.formantShift !== 1) relabelRate(raw, cfg.formantShift);
      const file = `${scene.id}-${i}.wav`;
      const out = join(outDir, file);
      execFileSync("afconvert", ["-f", "WAVE", "-d", `LEI16@${RATE}`, raw, out]);

      const wav = readWav(out);
      const duration = wav.dataSize / 2 / wav.rate;
      const meta = JSON.parse(readFileSync(join(tmp, "metadata.json"), "utf8")) as {
        Metadata: { Type: string; Data: { Offset: number; Duration: number } }[];
      };
      const words = meta.Metadata.filter((m) => m.Type === "WordBoundary").map(
        (m) =>
          [
            +(m.Data.Offset / 1e7 / cfg.formantShift).toFixed(3),
            +((m.Data.Offset + m.Data.Duration) / 1e7 / cfg.formantShift).toFixed(3),
          ] as [number, number],
      );
      timeline[scene.id].push({ file: `voice/${lang}/${file}`, duration: +duration.toFixed(3), words });
      console.log(lang, file, duration.toFixed(2) + "s");
    }
  }
  writeFileSync(join(root, "src", `voice-${lang}.json`), JSON.stringify(timeline, null, 1));
}

const langs = (process.argv[2] ? [process.argv[2]] : ["fr", "en"]) as Lang[];
for (const lang of langs) await synth(lang);
process.exit(0);
