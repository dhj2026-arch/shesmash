import { interpolate } from "remotion";
import { script, type Lang, type SceneId } from "./script";
import en from "./voice-en.json";
import fr from "./voice-fr.json";

export const FPS = 30;
const LEAD = 18;
const GAP = 10;
const TAIL: Partial<Record<SceneId, number>> = { goal: 40, outro: 120 };
const DEFAULT_TAIL = 26;

type VoiceLine = { file: string; duration: number; words: number[][] };
const voice = { fr, en } as Record<Lang, Record<SceneId, VoiceLine[]>>;

export type TimedLine = { text: string; file: string; from: number; frames: number; words: number[][] };
export type TimedScene = { id: SceneId; title: string; step: number; from: number; frames: number; lines: TimedLine[] };

export function buildTimeline(lang: Lang) {
  let cursor = 0;
  const scenes: TimedScene[] = script[lang].map((scene, index, all) => {
    let t = LEAD;
    const lines = scene.lines.map((line, i) => {
      const v = voice[lang][scene.id][i];
      const frames = Math.ceil(v.duration * FPS);
      const timed = { text: line.text, file: v.file, from: t, frames, words: v.words };
      t += frames + GAP;
      return timed;
    });
    const frames = t - GAP + (TAIL[scene.id] ?? DEFAULT_TAIL);
    const step = index > 0 && index < all.length - 1 ? index : 0;
    const timed = { id: scene.id, title: scene.title, step, from: cursor, frames, lines };
    cursor += frames;
    return timed;
  });
  return { scenes, frames: cursor };
}

export function lineIndexAt(scene: TimedScene, frame: number) {
  let index = -1;
  scene.lines.forEach((line, i) => {
    if (frame >= line.from) index = i;
  });
  return index;
}

export function isSpeaking(line: TimedLine | undefined, frame: number) {
  if (!line) return false;
  const s = (frame - line.from) / FPS;
  return line.words.some(([a, b]) => s >= a - 0.02 && s <= b + 0.03);
}

export const at = (line: TimedLine, progress: number) => line.from + Math.round(line.frames * progress);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const fade = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], clamp);
