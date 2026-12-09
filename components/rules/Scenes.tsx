"use client";

import { useEffect, useState } from "react";
import type { RulesCopy } from "@/lib/rules";
import { COURT, Court } from "./Court";
import { Mascot } from "./Mascot";
import { useReducedMotion } from "./useReducedMotion";

const WINE = "#5a0f2e";
const PINK_HOT = "#e9799c";
const MAGENTA = "#c2185b";
const SKIN = "#ffd9c7";

function useCycle(length: number, ms: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [length, ms, paused, index]);
  return [index, setIndex] as const;
}

function Shuttle({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M-2 -5 L-20 -11 L-20 11 L-2 5 Z" fill="#fff" stroke={WINE} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="0" cy="0" r="6" fill={PINK_HOT} stroke={WINE} strokeWidth="2" />
    </g>
  );
}

function Player({
  x,
  shirt,
  facing,
  swing,
}: {
  x: number;
  shirt: string;
  facing: 1 | -1;
  swing?: { values: string; keyTimes: string };
}) {
  const hand = x + 16 * facing;
  return (
    <g>
      <ellipse cx={x - 12 * facing} cy="86" rx="7" ry="12" fill={WINE} />
      <circle cx={x} cy="96" r="15" fill={SKIN} stroke={WINE} strokeWidth="3" />
      <circle cx={x + 6 * facing} cy="94" r="2.2" fill={WINE} />
      <path d={`M${x + 2 * facing} 102 q${4 * facing} 4 ${8 * facing} 0`} fill="none" stroke={WINE} strokeWidth="2" strokeLinecap="round" />
      <rect x={x - 14} y="112" width="28" height="38" rx="10" fill={shirt} stroke={WINE} strokeWidth="3" />
      <path d={`M${x - 7} 150 L${x - 10} 178 M${x + 7} 150 L${x + 12} 178`} stroke={WINE} strokeWidth="5" strokeLinecap="round" />
      <g>
        {swing && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            dur="3.2s"
            repeatCount="indefinite"
            values={swing.values
              .split(";")
              .map((v) => `${v} ${hand} 122`)
              .join(";")}
            keyTimes={swing.keyTimes}
          />
        )}
        <line x1={hand} y1="122" x2={hand + 18 * facing} y2="100" stroke={WINE} strokeWidth="4" strokeLinecap="round" />
        <ellipse
          cx={hand + 26 * facing}
          cy="88"
          rx="10"
          ry="14"
          fill="none"
          stroke={WINE}
          strokeWidth="3.5"
          transform={`rotate(${40 * facing} ${hand + 26 * facing} 88)`}
        />
      </g>
    </g>
  );
}

export function GoalScene({ label }: { label: string }) {
  const reduced = useReducedMotion();
  const path = "M112 86 Q200 -16 288 86";
  return (
    <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label={label}>
      <rect x="0" y="178" width="400" height="22" fill="#feb3c8" />
      <line x1="200" y1="100" x2="200" y2="178" stroke={WINE} strokeWidth="4" />
      <rect x="194" y="100" width="12" height="44" fill="#fff" stroke={WINE} strokeWidth="2" />
      <path d="M194 111 H206 M194 122 H206 M194 133 H206" stroke={WINE} strokeWidth="1" />
      <rect x="192" y="96" width="16" height="6" rx="2" fill={WINE} />
      <Player
        x={70}
        shirt={PINK_HOT}
        facing={1}
        swing={reduced ? undefined : { values: "20;0;-25;20", keyTimes: "0;0.14;0.9;1" }}
      />
      <Player
        x={330}
        shirt={MAGENTA}
        facing={-1}
        swing={reduced ? undefined : { values: "25;25;-20;0;25", keyTimes: "0;0.4;0.5;0.64;1" }}
      />
      {reduced ? (
        <g transform="translate(200 36) rotate(0)">
          <Shuttle />
        </g>
      ) : (
        <g>
          <animateMotion
            dur="3.2s"
            repeatCount="indefinite"
            path={path}
            rotate="auto"
            keyPoints="0;1;0"
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines="0.35 0 0.65 1;0.35 0 0.65 1"
          />
          <Shuttle />
        </g>
      )}
    </svg>
  );
}

function isWin(a: number, b: number) {
  return a === 30 || (a >= 21 && a - b >= 2);
}

export function ScoreScene({ copy }: { copy: RulesCopy["score"] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useCycle(copy.steps.length, 2600, reduced);
  const step = copy.steps[index];
  const won = isWin(step.a, step.b);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative grid w-full max-w-sm grid-cols-2 overflow-hidden rounded-3xl bg-wine text-center text-cream shadow-[0_20px_40px_-24px_rgba(90,15,45,0.8)]">
        {[
          { name: copy.you, value: step.a, tone: "text-pink" },
          { name: copy.them, value: step.b, tone: "text-cream" },
        ].map((side, i) => (
          <div key={side.name} className={`px-4 py-5 ${i === 0 ? "border-r border-cream/15" : ""}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cream/60">{side.name}</p>
            <p
              key={`${index}-${i}`}
              translate="no"
              className={`display mt-1 text-6xl not-italic tabular-nums motion-safe:animate-pop ${side.tone}`}
            >
              {side.value}
            </p>
          </div>
        ))}
        {won && (
          <span key={`win-${index}`} className="absolute left-3 top-2 text-2xl motion-safe:animate-pop" aria-hidden="true">
            🏆
          </span>
        )}
      </div>
      <p key={`note-${index}`} className="min-h-12 text-center font-semibold text-wine motion-safe:animate-pop">
        {step.note}
      </p>
      <div className="flex gap-2">
        {copy.steps.map((s, i) => (
          <button
            key={`${s.a}-${s.b}`}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${s.a}–${s.b}`}
            aria-current={i === index}
            className={`h-3 w-3 rounded-full transition ${i === index ? "w-7 bg-pink-hot" : "bg-wine/20 hover:bg-wine/40"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function MatchScene({ copy }: { copy: RulesCopy["match"] }) {
  const reduced = useReducedMotion();
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-3">
        {copy.sets.map((set, i) => (
          <div
            key={set}
            className={`flex flex-col items-center rounded-2xl px-4 py-3 text-sm font-semibold ${
              i < 2 ? "bg-pink text-wine" : "border-2 border-dashed border-wine/30 text-wine/70"
            }`}
          >
            <span>{set}</span>
            <span className="text-xs font-medium opacity-80">{i < 2 ? "✓" : copy.set3}</span>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 320 120" className="w-full max-w-md" role="img" aria-label={copy.swap}>
        <rect x="10" y="20" width="300" height="80" rx="6" fill="#fff0f4" stroke={WINE} strokeWidth="3" />
        <line x1="160" y1="12" x2="160" y2="108" stroke={WINE} strokeWidth="5" strokeLinecap="round" />
        {[
          { x: 85, fill: PINK_HOT, shift: 150 },
          { x: 235, fill: MAGENTA, shift: -150 },
        ].map((p) => (
          <g key={p.x}>
            {!reduced && (
              <animateTransform
                attributeName="transform"
                type="translate"
                dur="5s"
                repeatCount="indefinite"
                values={`0 0;0 0;${p.shift} 0;${p.shift} 0;0 0`}
                keyTimes="0;0.35;0.5;0.85;1"
                calcMode="spline"
                keySplines="0 0 1 1;0.5 0 0.5 1;0 0 1 1;0.5 0 0.5 1"
              />
            )}
            <circle cx={p.x} cy="60" r="18" fill={p.fill} stroke={WINE} strokeWidth="3" />
            <circle cx={p.x - 5} cy="56" r="2.5" fill={WINE} />
            <circle cx={p.x + 5} cy="56" r="2.5" fill={WINE} />
            <path d={`M${p.x - 6} 65 q6 6 12 0`} fill="none" stroke={WINE} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-2 text-sm font-semibold text-wine" translate="no">
        <span className="rounded-full bg-cream px-3 py-1">⏱ 11 · 60 s</span>
        <span className="rounded-full bg-cream px-3 py-1">⏱ 2 min</span>
        <span className="rounded-full bg-cream px-3 py-1">⇄ {copy.swap}</span>
      </div>
    </div>
  );
}

const SERVE_LAYOUT = {
  even: { server: [150, 217], receiver: [560, 88], box: { y: COURT.singlesSide, h: COURT.centre - COURT.singlesSide } },
  odd: { server: [150, 88], receiver: [560, 217], box: { y: COURT.centre, h: COURT.width - COURT.singlesSide - COURT.centre } },
} as const;

export function ServeScene({ copy }: { copy: RulesCopy["serve"] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useCycle(2, 3600, reduced);
  const side = index === 0 ? "even" : "odd";
  const layout = SERVE_LAYOUT[side];
  const [sx, sy] = layout.server;
  const [rx, ry] = layout.receiver;
  const boxX = COURT.net + COURT.shortService;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {(["even", "odd"] as const).map((key, i) => (
          <button
            key={key}
            type="button"
            onClick={() => setIndex(i)}
            aria-pressed={side === key}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              side === key ? "bg-wine text-pink" : "bg-cream text-wine hover:bg-pink/60"
            }`}
          >
            {key === "even" ? copy.evenShort : copy.oddShort}
          </button>
        ))}
      </div>
      <Court
        key={side}
        label={side === "even" ? copy.even : copy.odd}
        className="w-full"
        under={
          <rect
            x={boxX}
            y={layout.box.y}
            width={COURT.length - boxX}
            height={layout.box.h}
            fill={PINK_HOT}
            className="opacity-50 motion-safe:animate-pulse-soft"
          />
        }
      >
        <line
          x1={sx}
          y1={sy}
          x2={rx - 40}
          y2={ry}
          stroke={MAGENTA}
          strokeWidth="4"
          strokeDasharray="10 10"
          markerEnd="url(#arrow)"
        />
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={MAGENTA} />
          </marker>
        </defs>
        <circle cx={sx} cy={sy} r="22" fill={PINK_HOT} stroke={WINE} strokeWidth="4" />
        <circle cx={rx} cy={ry} r="22" fill={MAGENTA} stroke={WINE} strokeWidth="4" />
        <text x={sx} y={sy + (side === "even" ? 48 : -34)} textAnchor="middle" fontSize="22" fontWeight="700" fill={WINE}>
          {copy.server}
        </text>
        <text x={rx} y={ry + (side === "even" ? -34 : 48)} textAnchor="middle" fontSize="22" fontWeight="700" fill={WINE}>
          {copy.receiver}
        </text>
        {!reduced && (
          <g>
            <animateMotion
              dur="1.8s"
              repeatCount="indefinite"
              path={`M${sx} ${sy} Q${COURT.net} ${(sy + ry) / 2 - 70} ${rx - 30} ${ry}`}
              keyPoints="0;1;1"
              keyTimes="0;0.7;1"
              calcMode="linear"
              rotate="auto"
            />
            <Shuttle scale={1.3} />
          </g>
        )}
      </Court>
      <p key={`caption-${side}`} className="text-center font-semibold text-wine motion-safe:animate-pop">
        {side === "even" ? copy.even : copy.odd}
      </p>
    </div>
  );
}

const MODES = ["singles", "doublesServe", "doublesRally"] as const;

export function CourtScene({ copy }: { copy: RulesCopy["court"] }) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("singles");
  const { length: L, width: W, net, singlesSide: s, shortService, doublesLongService: d } = COURT;
  const areas =
    mode === "singles"
      ? [{ x: 0, y: s, w: L, h: W - 2 * s }]
      : mode === "doublesServe"
        ? [
            { x: d, y: 0, w: net - shortService - d, h: W },
            { x: net + shortService, y: 0, w: L - d - net - shortService, h: W },
          ]
        : [{ x: 0, y: 0, w: L, h: W }];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        {MODES.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            aria-pressed={mode === key}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === key ? "bg-wine text-pink" : "bg-cream text-wine hover:bg-pink/60"
            }`}
          >
            {copy.modes[key].label}
          </button>
        ))}
      </div>
      <Court
        label={copy.modes[mode].note}
        className="w-full"
        under={areas.map((a) => (
          <rect
            key={`${mode}-${a.x}`}
            x={a.x}
            y={a.y}
            width={a.w}
            height={a.h}
            fill={PINK_HOT}
            className="opacity-50 motion-safe:animate-pulse-soft"
          />
        ))}
      />
      <p key={mode} className="min-h-12 text-center font-semibold text-wine motion-safe:animate-pop">
        {copy.modes[mode].note}
      </p>
    </div>
  );
}

export function Quiz({ copy }: { copy: RulesCopy["quiz"] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => copy.questions.map(() => null));
  const done = answers.every((a) => a !== null);
  const score = answers.filter((a, i) => a === copy.questions[i].answer).length;
  const total = copy.questions.length;
  return (
    <div className="grid gap-4">
      {copy.questions.map((q, qi) => {
        const picked = answers[qi];
        const right = picked === q.answer;
        return (
          <div key={q.q} className="rounded-3xl bg-white p-5 shadow-[0_16px_40px_-28px_rgba(90,15,45,0.6)] sm:p-6">
            <p className="font-semibold text-wine">
              <span className="mr-2 text-pink-hot">{qi + 1}.</span>
              {q.q}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {q.options.map((option, oi) => {
                const chosen = picked === oi;
                const tone =
                  picked === null
                    ? "bg-cream text-wine hover:bg-pink/60"
                    : oi === q.answer
                      ? "bg-wine text-pink"
                      : chosen
                        ? "bg-pink-hot/30 text-wine line-through"
                        : "bg-cream/60 text-wine/50";
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition ${tone}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <p className="mt-3 text-sm text-wine-soft motion-safe:animate-pop" role="status">
                <strong className={right ? "text-wine" : "text-pink-hot"}>{right ? copy.correct : copy.wrong}</strong>{" "}
                {q.explain}
              </p>
            )}
          </div>
        );
      })}
      {done && (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-wine p-6 text-center text-cream motion-safe:animate-pop">
          <Mascot mood={score === total ? "happy" : "oops"} className="h-20 w-16 motion-safe:animate-bob" />
          <p className="display text-4xl not-italic text-pink" translate="no">
            {copy.result.replace("{score}", String(score)).replace("{total}", String(total))}
          </p>
          <p className="font-semibold">{score === total ? copy.perfect : copy.good}</p>
          <button
            type="button"
            onClick={() => setAnswers(copy.questions.map(() => null))}
            className="rounded-full bg-pink px-5 py-2 text-sm font-semibold text-wine transition hover:bg-pink-hot"
          >
            {copy.retry}
          </button>
        </div>
      )}
    </div>
  );
}
