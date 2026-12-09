// Synthesises the sound effects and the background loop.
// Usage: node scripts/sfx.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RATE = 48000;
const outDir = join(import.meta.dirname, "..", "public", "sfx");
mkdirSync(outDir, { recursive: true });

function writeWav(name: string, samples: Float32Array) {
  const data = Buffer.alloc(samples.length * 2);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0.98 ? 0.98 / peak : 1;
  samples.forEach((s, i) => data.writeInt16LE(Math.round(s * gain * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(join(outDir, `${name}.wav`), Buffer.concat([header, data]));
}

function render(seconds: number, fn: (t: number) => number) {
  const out = new Float32Array(Math.round(seconds * RATE));
  for (let i = 0; i < out.length; i++) out[i] = fn(i / RATE);
  return out;
}

let seed = 7;
const noise = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

// Racket "pock": a short noise click on top of a fast-decaying tone.
writeWav(
  "hit",
  render(0.18, (t) => 0.7 * noise() * Math.exp(-t * 120) + 0.6 * Math.sin(2 * Math.PI * 820 * t) * Math.exp(-t * 35)),
);

// Point "ding": two bell partials.
writeWav(
  "ding",
  render(0.9, (t) =>
    (0.5 * Math.sin(2 * Math.PI * 1318.5 * t) + 0.35 * Math.sin(2 * Math.PI * 1975.5 * t)) * Math.exp(-t * 5) * Math.min(1, t * 400),
  ),
);

// Cartoon "boing" for faults and oops moments.
{
  let phase = 0;
  writeWav(
    "boing",
    render(0.55, (t) => {
      const f = 180 + 260 * Math.exp(-t * 6) + 25 * Math.sin(2 * Math.PI * 14 * t);
      phase += (2 * Math.PI * f) / RATE;
      return 0.8 * Math.sin(phase) * Math.exp(-t * 4.5) * Math.min(1, t * 300);
    }),
  );
}

// Whoosh between scenes: low-passed noise swelling and fading.
{
  let lp = 0;
  writeWav(
    "whoosh",
    render(0.45, (t) => {
      const cutoff = 0.04 + 0.25 * Math.sin((Math.PI * t) / 0.45);
      lp += cutoff * (noise() - lp);
      return 1.6 * lp * Math.sin((Math.PI * t) / 0.45);
    }),
  );
}

// "Pop" when something appears.
{
  let phase = 0;
  writeWav(
    "pop",
    render(0.12, (t) => {
      phase += (2 * Math.PI * (380 + 5200 * t)) / RATE;
      return 0.7 * Math.sin(phase) * Math.exp(-t * 30);
    }),
  );
}

// Cheerful 4-chord loop (C G Am F) at 116 bpm, 8 bars.
{
  const bpm = 116;
  const beat = 60 / bpm;
  const bars = 8;
  const length = bars * 4 * beat;
  const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const chords = [
    [60, 64, 67],
    [55, 59, 62],
    [57, 60, 64],
    [53, 57, 60],
  ];
  const melody = [72, 76, 79, 76, 74, 71, 74, 79, 76, 72, 76, 81, 77, 72, 74, 77];
  const tri = (x: number) => (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * x));
  writeWav(
    "music",
    render(length, (t) => {
      const bar = Math.floor(t / (4 * beat)) % 4;
      const chord = chords[bar];
      const eighth = Math.floor(t / (beat / 2));
      const tIn8 = t - eighth * (beat / 2);
      const arp = midi(chord[eighth % 3] + 12);
      let s = 0.16 * tri(arp * t) * Math.exp(-tIn8 * 7);
      const tInBeat = t % beat;
      s += 0.22 * Math.sin(2 * Math.PI * midi(chord[0] - 24) * t) * Math.exp(-tInBeat * 3.5);
      const quarter = Math.floor(t / beat) % melody.length;
      s += 0.11 * Math.sin(2 * Math.PI * midi(melody[quarter]) * t) * Math.exp(-tInBeat * 2.5) * Math.min(1, tInBeat * 80);
      if (eighth % 2 === 1) s += 0.05 * noise() * Math.exp(-tIn8 * 60);
      const fade = Math.min(1, t / 0.01, (length - t) / 0.01);
      return s * fade;
    }),
  );
}

console.log("sfx written to", outDir);
