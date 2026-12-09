import { Html5Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COURT, Court } from "./Court";
import { C, Shuttle } from "./Mascot";
import type { Labels, Lang } from "./script";
import { at, clamp, fade, lineIndexAt, type TimedScene } from "./timeline";

export type SceneProps = { scene: TimedScene; labels: Labels; lang: Lang };

const STAGE = { w: 1680, h: 600 };
const font = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

function usePop() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (from: number) =>
    frame < from ? 0 : spring({ frame: frame - from, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
}

function Sfx({ at: from, name, volume = 0.5 }: { at: number; name: string; volume?: number }) {
  return (
    <Sequence from={Math.max(0, Math.round(from))} layout="none">
      <Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
}

function Confetti({ from, x = STAGE.w / 2, y = STAGE.h / 2, count = 80 }: { from: number; x?: number; y?: number; count?: number }) {
  const frame = useCurrentFrame();
  const d = frame - from;
  if (d < 0 || d > 100) return null;
  const colors = [C.hot, C.magenta, C.pink, C.wine, "#ffd166"];
  return (
    <svg width={STAGE.w} height={STAGE.h} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const angle = random(`a${from}-${i}`) * Math.PI * 2;
        const speed = 7 + random(`v${from}-${i}`) * 13;
        const px = x + Math.cos(angle) * speed * d;
        const py = y + (Math.sin(angle) * speed - 9) * d + 0.32 * d * d;
        const spin = d * (8 + random(`s${from}-${i}`) * 14);
        return (
          <rect
            key={i}
            x={px}
            y={py}
            width="14"
            height="8"
            rx="2"
            fill={colors[i % colors.length]}
            opacity={interpolate(d, [70, 100], [1, 0], clamp)}
            transform={`rotate(${spin} ${px + 7} ${py + 4})`}
          />
        );
      })}
    </svg>
  );
}

function Chip({ children, scale = 1, tone = "wine", style }: { children: React.ReactNode; scale?: number; tone?: "wine" | "pink"; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        display: "inline-block",
        padding: "14px 30px",
        borderRadius: 999,
        fontFamily: font,
        fontWeight: 800,
        fontSize: 40,
        background: tone === "wine" ? C.wine : C.pink,
        color: tone === "wine" ? C.pink : C.wine,
        transform: `scale(${scale})`,
        boxShadow: "0 18px 40px -22px rgba(90,15,45,0.8)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Stamp({ text, scale, color = C.magenta, style }: { text: string; scale: number; color?: string; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        fontFamily: font,
        fontWeight: 900,
        fontSize: 72,
        color,
        border: `8px solid ${color}`,
        borderRadius: 24,
        padding: "6px 26px",
        transform: `rotate(-10deg) scale(${scale})`,
        background: "rgba(255,255,255,0.85)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
}

// ---------------------------------------------------------------- intro

export function IntroScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const go = scene.lines[2];
  const orbit = frame / 14;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 90 }}>
      <div style={{ position: "relative", width: 420, height: 420, transform: `scale(${pop(4)})` }}>
        <Img src={staticFile("logo.svg")} style={{ width: 420, height: 420, filter: "drop-shadow(0 30px 40px rgba(90,15,45,0.35))" }} />
        <svg width="420" height="420" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Shuttle x={210 + Math.cos(orbit) * 250} y={210 + Math.sin(orbit) * 250} rotate={(orbit * 180) / Math.PI + 90} scale={2.6} />
        </svg>
      </div>
      <div style={{ fontFamily: font, color: C.wine }}>
        <div
          style={{
            fontSize: 150,
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: -4,
            lineHeight: 1,
            opacity: fade(frame, 12, 24),
            transform: `translateX(${interpolate(frame, [12, 30], [80, 0], clamp)}px)`,
          }}
        >
          <span style={{ color: C.hot }}>Her</span>Smash
        </div>
        <div style={{ marginTop: 26, opacity: fade(frame, 26, 38) }}>
          <Chip>{labels.rules}</Chip>
        </div>
        <div style={{ marginTop: 22, fontSize: 52, fontWeight: 700, opacity: fade(frame, 34, 46) }}>{scene.title} ⏱</div>
      </div>
      <Confetti from={go.from + 4} />
      <Sfx at={4} name="pop" />
      <Sfx at={go.from + 4} name="ding" volume={0.45} />
    </div>
  );
}

// ---------------------------------------------------------------- goal

const XA = 152;
const XB = 494;
const HIT_Y = 84;
const FLOOR = 178;

function Player({ x, shirt, facing, angle }: { x: number; shirt: string; facing: 1 | -1; angle: number }) {
  const hand = x + 16 * facing;
  return (
    <g>
      <ellipse cx={x - 12 * facing} cy="86" rx="7" ry="12" fill={C.wine} />
      <circle cx={x} cy="96" r="15" fill={C.skin} stroke={C.wine} strokeWidth="3" />
      <circle cx={x + 6 * facing} cy="94" r="2.2" fill={C.wine} />
      <path d={`M${x + 2 * facing} 102 q${4 * facing} 4 ${8 * facing} 0`} fill="none" stroke={C.wine} strokeWidth="2" strokeLinecap="round" />
      <rect x={x - 14} y="112" width="28" height="38" rx="10" fill={shirt} stroke={C.wine} strokeWidth="3" />
      <path d={`M${x - 7} 150 L${x - 10} ${FLOOR} M${x + 7} 150 L${x + 12} ${FLOOR}`} stroke={C.wine} strokeWidth="5" strokeLinecap="round" />
      <g transform={`rotate(${angle * facing} ${hand} 122)`}>
        <line x1={hand} y1="122" x2={hand + 18 * facing} y2="100" stroke={C.wine} strokeWidth="4" strokeLinecap="round" />
        <ellipse
          cx={hand + 26 * facing}
          cy="88"
          rx="10"
          ry="14"
          fill="rgba(255,255,255,0.6)"
          stroke={C.wine}
          strokeWidth="3.5"
          transform={`rotate(${40 * facing} ${hand + 26 * facing} 88)`}
        />
      </g>
    </g>
  );
}

function swingAngle(frame: number, hits: number[]) {
  let angle = -20;
  for (const hit of hits) {
    const d = frame - hit;
    if (d >= -7 && d < 0) angle = interpolate(d, [-7, 0], [-30, 30]);
    else if (d >= 0 && d <= 14) angle = interpolate(d, [0, 14], [30, -20]);
  }
  return angle;
}

const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);

export function GoalScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2, l3] = scene.lines;
  const P = 40;
  const start = l0.from - 8;
  let kFall = Math.ceil((l2.from - 6 - start) / P);
  if (kFall % 2 === 0) kFall += 1;
  const fallStart = start + kFall * P;
  const fallFrames = 34;
  const landing = fallStart + fallFrames;
  const restX = 205;

  const pos = (f: number): [number, number] => {
    if (f < start) return [XA, HIT_Y];
    if (f < fallStart) {
      const k = Math.floor((f - start) / P);
      const e = easeInOut(((f - start) % P) / P);
      const x = k % 2 === 0 ? XA + (XB - XA) * e : XB - (XB - XA) * e;
      return [x, HIT_Y - 120 * 4 * e * (1 - e)];
    }
    const u = Math.min(1, (f - fallStart) / fallFrames);
    if (u < 1) return [XB + (restX - XB) * u, HIT_Y + (FLOOR - 6 - HIT_Y) * u * u - 110 * 4 * u * (1 - u)];
    const bounce = Math.max(0, 1 - (f - landing) / 14) * Math.abs(Math.sin((f - landing) / 2.2)) * 10;
    return [restX - Math.min(18, (f - landing) * 1.2), FLOOR - 6 - bounce];
  };
  const [sx, sy] = pos(frame);
  const [px, py] = pos(Math.min(frame, landing) - 1);
  const [nx, ny] = pos(Math.min(frame, landing - 0.01) + 0.01);
  const rot = frame >= landing ? 115 : (Math.atan2(ny - py, nx - px) * 180) / Math.PI;

  const hitsLeft: number[] = [];
  const hitsRight: number[] = [];
  for (let k = 0; k <= kFall; k++) (k % 2 === 0 ? hitsLeft : hitsRight).push(start + k * P);
  const leftAngle = swingAngle(frame, [...hitsLeft, landing + 3]);
  const rightAngle = swingAngle(frame, hitsRight);

  const S = 2.6;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg viewBox="0 -14 646 231" width={STAGE.w} height={STAGE.h}>
        <rect x="-40" y={FLOOR} width="726" height="60" fill={C.pink} />
        <line x1="323" y1="100" x2="323" y2={FLOOR} stroke={C.wine} strokeWidth="4" />
        <rect x="316" y="100" width="14" height="46" fill="#fff" stroke={C.wine} strokeWidth="2" />
        <path d="M316 111 H330 M316 122 H330 M316 133 H330 M323 100 V146" stroke={C.wine} strokeWidth="1" />
        <rect x="313" y="96" width="20" height="6" rx="2" fill={C.wine} />
        <Player x={110} shirt={C.hot} facing={1} angle={leftAngle} />
        <Player x={536} shirt={C.magenta} facing={-1} angle={rightAngle} />
        <Shuttle x={sx} y={sy} rotate={rot} />
        {frame >= landing && frame >= l3.from && (
          <text x={sx - 6} y={sy - 18 + Math.sin(frame / 5) * 2} fontSize="18" textAnchor="middle">
            💫
          </text>
        )}
      </svg>
      {frame >= l1.from && frame < l2.from && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 30 * 0 + 40, textAlign: "center" }}>
          <Chip scale={pop(l1.from)}>☝️ {labels.oneHit}</Chip>
        </div>
      )}
      {frame >= landing && (
        <Stamp text={labels.oops} scale={pop(landing)} style={{ left: restX * S - 60, top: 40 }} />
      )}
      {hitsLeft.concat(hitsRight).map((h) => (
        <Sfx key={h} at={h} name="hit" volume={0.55} />
      ))}
      <Sfx at={landing} name="boing" volume={0.6} />
    </div>
  );
}

// ---------------------------------------------------------------- score

export function ScoreScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2, l3, l4] = scene.lines;
  const events: { f: number; a: number; b: number; win?: boolean }[] = [
    { f: 0, a: 17, b: 17 },
    { f: at(l0, 0.2), a: 18, b: 17 },
    { f: at(l0, 0.45), a: 18, b: 18 },
    { f: at(l0, 0.7), a: 19, b: 18 },
    { f: at(l1, 0.05), a: 20, b: 18 },
    { f: at(l2, 0.05), a: 20, b: 19 },
    { f: at(l2, 0.35), a: 20, b: 20 },
    { f: at(l3, 0.02), a: 21, b: 20 },
    { f: at(l3, 0.55), a: 22, b: 20, win: true },
    { f: at(l4, 0.02), a: 29, b: 29 },
    { f: at(l4, 0.6), a: 30, b: 29, win: true },
  ];
  let i = 0;
  events.forEach((e, j) => {
    if (frame >= e.f) i = j;
  });
  const cur = events[i];
  const prev = events[Math.max(0, i - 1)];
  const bumpA = cur.a !== prev.a ? pop(cur.f) : 1;
  const bumpB = cur.b !== prev.b ? pop(cur.f) : 1;
  const target = frame >= at(l1, 0.4) && frame < l2.from;
  const lead = frame >= at(l2, 0.55) && frame < l3.from;

  const panel = (name: string, value: number, bump: number, color: string, winner: boolean) => (
    <div
      style={{
        width: 470,
        height: 380,
        borderRadius: 48,
        background: winner ? C.magenta : C.wine,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 40px 60px -36px rgba(90,15,45,0.9)",
      }}
    >
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 36, letterSpacing: 6, textTransform: "uppercase", color: "rgba(255,247,243,0.7)" }}>
        {name}
      </div>
      <div
        style={{
          fontFamily: font,
          fontWeight: 900,
          fontStyle: "italic",
          fontSize: 230,
          lineHeight: 1,
          color,
          transform: `scale(${0.6 + 0.4 * bump})`,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
    </div>
  );

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
      {panel(labels.you, cur.a, bumpA, C.pink, !!cur.win)}
      <div style={{ fontFamily: font, fontSize: 120, fontWeight: 900, color: C.wine }}>–</div>
      {panel(labels.them, cur.b, bumpB, C.cream, false)}
      {target && <Chip scale={pop(at(l1, 0.4))} style={{ position: "absolute", top: -10 }}>🎯 {labels.target}</Chip>}
      {lead && <Chip scale={pop(at(l2, 0.55))} style={{ position: "absolute", top: -10 }}>⚖️ {labels.lead}</Chip>}
      {cur.win && (
        <div style={{ position: "absolute", top: -40, left: 360, fontSize: 130, transform: `scale(${pop(cur.f)}) rotate(-12deg)` }}>🏆</div>
      )}
      {events.filter((e) => e.win).map((e) => <Confetti key={e.f} from={e.f} x={560} y={200} />)}
      {events.slice(1).map((e) => (
        <Sfx key={e.f} at={e.f} name={e.win ? "ding" : "pop"} volume={e.win ? 0.5 : 0.35} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- match

function Stopwatch({ progress, label }: { progress: number; label: string }) {
  const r = 150;
  const len = 2 * Math.PI * r;
  return (
    <svg width="380" height="420" viewBox="-190 -230 380 420">
      <rect x="-26" y="-222" width="52" height="34" rx="8" fill={C.wine} />
      <circle r={r + 18} fill="#fff" stroke={C.wine} strokeWidth="10" />
      <circle r={r} fill="none" stroke={C.pink} strokeWidth="26" />
      <circle
        r={r}
        fill="none"
        stroke={C.magenta}
        strokeWidth="26"
        strokeDasharray={len}
        strokeDashoffset={len * progress}
        transform="rotate(-90)"
        strokeLinecap="round"
      />
      <text y="28" textAnchor="middle" fontFamily={font} fontWeight="900" fontStyle="italic" fontSize="96" fill={C.wine}>
        {label}
      </text>
    </svg>
  );
}

export function MatchScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2, l3] = scene.lines;
  const idx = lineIndexAt(scene, frame);
  const chipsAt = [l0.from + 4, l0.from + 22, at(l0, 0.6)];

  const countdown = (line: typeof l1, total: number) => {
    const p = interpolate(frame, [line.from + 10, line.from + line.frames], [0, 1], clamp);
    return { p, left: Math.round(total * (1 - p)) };
  };
  const swap = interpolate(frame, [l3.from + 15, l3.from + 55], [0, 1], { ...clamp, easing: easeInOut });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {labels.sets.map((set, i) => (
          <div
            key={set}
            style={{
              transform: `scale(${pop(chipsAt[i])})`,
              width: 260,
              padding: "20px 0",
              borderRadius: 32,
              textAlign: "center",
              fontFamily: font,
              fontWeight: 800,
              fontSize: 44,
              color: C.wine,
              background: i < 2 ? C.pink : "rgba(255,255,255,0.7)",
              border: i < 2 ? "none" : `5px dashed ${C.wine}55`,
            }}
          >
            {set}
            <div style={{ fontSize: 32, fontWeight: 700, opacity: 0.8 }}>{i < 2 ? "✓" : labels.set3}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 60 }}>
        {idx <= 0 && frame >= at(l0, 0.35) && <Chip scale={pop(at(l0, 0.35)) * 1.3}>🏆 {labels.bestOf}</Chip>}
        {idx === 1 && (
          <>
            <Chip tone="pink" scale={pop(l1.from) * 1.2}>11 pts</Chip>
            <div style={{ transform: `scale(${pop(l1.from + 6) * 0.85})` }}>
              <Stopwatch progress={countdown(l1, 60).p} label={`${countdown(l1, 60).left} s`} />
            </div>
            <div style={{ fontSize: 150, transform: `translateY(${Math.sin(frame / 6) * 12}px) rotate(${Math.sin(frame / 9) * 10}deg)` }}>🥤</div>
          </>
        )}
        {idx === 2 && (
          <div style={{ transform: `scale(${pop(l2.from) * 0.85})` }}>
            <Stopwatch
              progress={countdown(l2, 120).p}
              label={`${Math.floor(countdown(l2, 120).left / 60)}:${String(countdown(l2, 120).left % 60).padStart(2, "0")}`}
            />
          </div>
        )}
        {idx === 3 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, transform: `scale(${pop(l3.from)})` }}>
            <svg width="1000" height="300" viewBox="0 0 1000 300">
              <rect x="20" y="20" width="960" height="260" rx="10" fill={C.blush} stroke={C.wine} strokeWidth="8" />
              <line x1="500" y1="6" x2="500" y2="294" stroke={C.wine} strokeWidth="12" strokeLinecap="round" />
              {[
                { x: 260, fill: C.hot, dir: 1 },
                { x: 740, fill: C.magenta, dir: -1 },
              ].map((p) => {
                const cx = p.x + p.dir * 480 * swap;
                const cy = 150 - Math.sin(swap * Math.PI) * 70 * p.dir;
                return (
                  <g key={p.x}>
                    <circle cx={cx} cy={cy} r="58" fill={p.fill} stroke={C.wine} strokeWidth="7" />
                    <circle cx={cx - 18} cy={cy - 12} r="7" fill={C.wine} />
                    <circle cx={cx + 18} cy={cy - 12} r="7" fill={C.wine} />
                    <path d={`M${cx - 20} ${cy + 16} q20 18 40 0`} fill="none" stroke={C.wine} strokeWidth="7" strokeLinecap="round" />
                  </g>
                );
              })}
            </svg>
            <Chip>⇄ {labels.swap}</Chip>
          </div>
        )}
      </div>
      {chipsAt.map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.35} />
      ))}
      <Sfx at={l1.from} name="ding" volume={0.35} />
      <Sfx at={l3.from + 15} name="whoosh" volume={0.6} />
    </div>
  );
}

// ---------------------------------------------------------------- serve

function ServeCourt({ side, cycleFrom, badge, badgePop }: { side: "even" | "odd"; cycleFrom: number; badge?: string; badgePop: number }) {
  const frame = useCurrentFrame();
  const server = side === "even" ? [150, 217] : [150, 88];
  const receiver = side === "even" ? [560, 88] : [560, 217];
  const boxX = COURT.net + COURT.shortService;
  const boxY = side === "even" ? COURT.singlesSide : COURT.centre;
  const boxH = side === "even" ? COURT.centre - COURT.singlesSide : COURT.width - COURT.singlesSide - COURT.centre;
  const cycle = 54;
  const u = Math.max(0, Math.min(1, (((frame - cycleFrom) % cycle) + cycle) % cycle / 34));
  const tx = receiver[0] - 40;
  const ty = receiver[1] + (side === "even" ? 10 : -10);
  const cx = COURT.net;
  const cy = (server[1] + ty) / 2 - 70;
  const bx = (1 - u) ** 2 * server[0] + 2 * (1 - u) * u * cx + u ** 2 * tx;
  const by = (1 - u) ** 2 * server[1] + 2 * (1 - u) * u * cy + u ** 2 * ty;
  const dx = 2 * (1 - u) * (cx - server[0]) + 2 * u * (tx - cx);
  const dy = 2 * (1 - u) * (cy - server[1]) + 2 * u * (ty - cy);
  return (
    <Court
      label="serve"
      className=""
      under={
        <rect x={boxX} y={boxY} width={COURT.length - boxX} height={boxH} fill={C.hot} opacity={0.35 + 0.2 * Math.sin(frame / 6)} />
      }
    >
      <path
        d={`M${server[0]} ${server[1]} Q${cx} ${cy} ${tx} ${ty}`}
        fill="none"
        stroke={C.magenta}
        strokeWidth="4"
        strokeDasharray="10 10"
      />
      <circle cx={server[0]} cy={server[1]} r="24" fill={C.hot} stroke={C.wine} strokeWidth="4" />
      <circle cx={receiver[0]} cy={receiver[1]} r="24" fill={C.magenta} stroke={C.wine} strokeWidth="4" />
      {badge && (
        <g transform={`translate(${server[0] + 48} ${server[1] - 30}) scale(${badgePop})`}>
          <circle r="30" fill={C.wine} />
          <text y="13" textAnchor="middle" fontFamily={font} fontWeight="900" fontSize="38" fill={C.pink}>
            {badge}
          </text>
        </g>
      )}
      <Shuttle x={bx} y={by} rotate={(Math.atan2(dy, dx) * 180) / Math.PI} scale={1.5} />
    </Court>
  );
}

function ServeSide({ feetLabel, lineLabel }: { feetLabel: string; lineLabel: string }) {
  const frame = useCurrentFrame();
  const t = (frame % 60) / 60;
  const angle = interpolate(t, [0, 0.35, 0.5, 1], [-60, -60, 40, -60]);
  const hit = t > 0.47;
  const sx = hit ? interpolate(t, [0.47, 1], [176, 330], clamp) : 176;
  const sy = hit ? interpolate(t, [0.47, 1], [138, 70], clamp) : 138;
  return (
    <svg viewBox="0 0 520 220" width={1300} height={550}>
      <rect x="0" y={FLOOR} width="520" height="42" fill={C.pink} />
      <line x1="0" y1="110" x2="520" y2="110" stroke={C.magenta} strokeWidth="3" strokeDasharray="10 8" />
      <text x="510" y="102" textAnchor="end" fontFamily={font} fontWeight="900" fontSize="22" fill={C.magenta}>
        {lineLabel}
      </text>
      <ellipse cx="128" cy="86" rx="7" ry="12" fill={C.wine} />
      <circle cx="140" cy="96" r="15" fill={C.skin} stroke={C.wine} strokeWidth="3" />
      <circle cx="146" cy="94" r="2.2" fill={C.wine} />
      <rect x="126" y="112" width="28" height="38" rx="10" fill={C.hot} stroke={C.wine} strokeWidth="3" />
      <path d={`M133 150 L130 ${FLOOR} M147 150 L152 ${FLOOR}`} stroke={C.wine} strokeWidth="5" strokeLinecap="round" />
      <g transform={`rotate(${angle} 152 132)`}>
        <line x1="152" y1="132" x2="174" y2="132" stroke={C.wine} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="186" cy="132" rx="14" ry="10" fill="rgba(255,255,255,0.6)" stroke={C.wine} strokeWidth="3.5" />
      </g>
      <Shuttle x={sx} y={sy} rotate={hit ? -25 : 90} scale={0.9} />
      <text x="140" y="208" textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="16" fill={C.wine}>
        👣 {feetLabel} ✓
      </text>
    </svg>
  );
}

export function ServeScene({ scene, labels, lang }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2, l3] = scene.lines;
  const idx = lineIndexAt(scene, frame);
  const side = idx === 3 ? "odd" : "even";
  const showSide = idx === 1;
  const chip = idx === 2 ? labels.even : idx === 3 ? labels.odd : labels.diagonal;
  const chipFrom = idx === 2 ? l2.from : idx === 3 ? l3.from : l0.from;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {showSide ? (
        <div style={{ opacity: fade(frame, l1.from, l1.from + 8) }}>
          <ServeSide feetLabel={labels.feet} lineLabel={lang === "fr" ? "1,15 m" : "1.15 m"} />
        </div>
      ) : (
        <>
          <Chip scale={pop(chipFrom)} style={{ marginBottom: 6 }}>
            {chip}
          </Chip>
          <div key={side} style={{ width: 1180, opacity: fade(frame, idx === 3 ? l3.from : 0, (idx === 3 ? l3.from : 0) + 8) }}>
            <ServeCourt
              side={side}
              cycleFrom={idx === 3 ? l3.from : 4}
              badge={idx === 2 ? "6" : idx === 3 ? "7" : undefined}
              badgePop={pop(idx === 3 ? l3.from + 6 : l2.from + 6)}
            />
          </div>
        </>
      )}
      <Sfx at={l2.from + 6} name="pop" volume={0.35} />
      <Sfx at={l3.from + 6} name="pop" volume={0.35} />
    </div>
  );
}

// ---------------------------------------------------------------- court

export function CourtScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2, l3] = scene.lines;
  const idx = Math.max(0, lineIndexAt(scene, frame));
  const { length: L, width: W, net, singlesSide: s, shortService, doublesLongService: d } = COURT;
  const modes = [
    { label: labels.singles, areas: [{ x: 0, y: s, w: L, h: W - 2 * s }] },
    {
      label: labels.doublesServe,
      areas: [
        { x: d, y: 0, w: net - shortService - d, h: W },
        { x: net + shortService, y: 0, w: L - d - net - shortService, h: W },
      ],
    },
    { label: labels.doublesRally, areas: [{ x: 0, y: 0, w: L, h: W }] },
    { label: labels.doublesRally, areas: [{ x: 0, y: 0, w: L, h: W }] },
  ];
  const starts = [l0.from, l1.from, l2.from, l3.from];
  const mode = modes[idx];
  const glow = 0.4 + 0.15 * Math.sin(frame / 6) ;
  const drop = l3.from + 14;
  const landFrames = 26;
  const u = interpolate(frame, [drop, drop + landFrames], [0, 1], clamp);
  const landed = frame >= drop + landFrames;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Chip key={idx} scale={pop(starts[idx])} style={{ marginBottom: 6 }}>
        {mode.label}
      </Chip>
      <div style={{ width: 1180, position: "relative" }}>
        <Court
          label="court"
          under={mode.areas.map((a) => (
            <rect key={`${idx}-${a.x}`} x={a.x} y={a.y} width={a.w} height={a.h} fill={C.hot} opacity={glow * fade(frame, starts[idx], starts[idx] + 10)} />
          ))}
        >
          {frame >= drop && (
            <>
              {landed && <circle cx={L} cy={200} r={18 + (frame - drop - landFrames) * 1.5} fill="none" stroke={C.magenta} strokeWidth="4" opacity={interpolate(frame - drop - landFrames, [0, 20], [1, 0], clamp)} />}
              <Shuttle x={L} y={200 - 180 * (1 - u)} rotate={90} scale={1.6 + 2.4 * (1 - u)} />
            </>
          )}
        </Court>
        {landed && <Stamp text={`✓ ${labels.in}`} scale={pop(drop + landFrames)} color={C.wine} style={{ right: 40, top: 40 }} />}
      </div>
      {starts.slice(1, 3).map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.3} />
      ))}
      <Sfx at={drop + landFrames} name="ding" volume={0.5} />
    </div>
  );
}

// ---------------------------------------------------------------- faults

export function FaultsScene({ scene, labels }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [, l1, l2, l3, l4] = scene.lines;
  const appear = [at(l1, 0.02), at(l1, 0.5), at(l2, 0.02), at(l2, 0.5), at(l3, 0.02), at(l3, 0.5)];
  const shake = frame >= l4.from ? Math.sin(frame / 1.6) * 4 * Math.max(0, 1 - (frame - l4.from) / 40) : 0;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 500px)", gap: 30, justifyContent: "center", marginTop: -10 }}>
        {labels.faults.map(([icon, title], i) => {
          const p = pop(appear[i]);
          const shown = frame >= appear[i];
          return (
            <div
              key={title}
              style={{
                height: 250,
                borderRadius: 40,
                position: "relative",
                background: shown ? "#fff" : "rgba(255,255,255,0.4)",
                border: shown ? "none" : `5px dashed ${C.wine}33`,
                boxShadow: shown ? "0 30px 50px -34px rgba(90,15,45,0.7)" : "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `rotate(${shake * (i % 2 ? 1 : -1)}deg)`,
              }}
            >
              {shown ? (
                <div style={{ transform: `scale(${p})`, textAlign: "center" }}>
                  <div style={{ fontSize: 110, transform: `rotate(${Math.sin((frame - appear[i]) / 5) * 8}deg)` }}>{icon}</div>
                  <div style={{ fontFamily: font, fontWeight: 800, fontSize: 42, color: C.wine }}>{title}</div>
                </div>
              ) : (
                <div style={{ fontFamily: font, fontWeight: 900, fontSize: 100, color: `${C.wine}33` }}>?</div>
              )}
              {shown && (
                <div
                  style={{
                    position: "absolute",
                    top: 18,
                    right: 18,
                    background: C.magenta,
                    color: "#fff",
                    fontFamily: font,
                    fontWeight: 900,
                    fontSize: 24,
                    padding: "6px 14px",
                    borderRadius: 999,
                    transform: `scale(${pop(appear[i] + 6)}) rotate(8deg)`,
                  }}
                >
                  {labels.fault}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {frame >= at(l4, 0.4) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 570, textAlign: "center" }}>
          <Chip scale={pop(at(l4, 0.4)) * 1.15} tone="pink">
            {labels.plusOne}
          </Chip>
        </div>
      )}
      {appear.map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.35} />
      ))}
      <Sfx at={at(l4, 0.4)} name="boing" volume={0.55} />
    </div>
  );
}

// ---------------------------------------------------------------- outro

export function OutroScene({ scene, labels, lang }: SceneProps) {
  const frame = useCurrentFrame();
  const pop = usePop();
  const [l0, l1, l2] = scene.lines;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 80 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 30 }}>
        <div
          style={{
            fontFamily: font,
            fontWeight: 900,
            fontStyle: "italic",
            fontSize: 140,
            color: C.wine,
            transform: `scale(${pop(l0.from)})`,
            transformOrigin: "left center",
          }}
        >
          {labels.bravo} 🎉
        </div>
        {frame >= l1.from && (
          <div
            style={{
              transform: `scale(${pop(l1.from)})`,
              transformOrigin: "left center",
              background: C.wine,
              color: C.cream,
              borderRadius: 40,
              padding: "34px 48px",
              fontFamily: font,
            }}
          >
            <div style={{ fontSize: 60, fontWeight: 900, color: C.pink }}>🏸 {labels.date}</div>
            <div style={{ fontSize: 38, fontWeight: 600, marginTop: 8 }}>{labels.venue}</div>
          </div>
        )}
      </div>
      {frame >= l2.from && (
        <div
          style={{
            transform: `scale(${pop(l2.from)})`,
            background: "#fff",
            borderRadius: 40,
            padding: 30,
            textAlign: "center",
            boxShadow: "0 40px 60px -40px rgba(90,15,45,0.9)",
          }}
        >
          <Img src={staticFile(`qr/qr-inscription-${lang}.png`)} style={{ width: 330, height: 330 }} />
          <div style={{ fontFamily: font, fontWeight: 900, fontSize: 40, color: C.wine, marginTop: 10 }}>{labels.url}</div>
        </div>
      )}
      <Confetti from={l0.from} x={500} y={120} />
      <Confetti from={l2.from + 6} x={1300} y={150} count={60} />
      <Sfx at={l0.from} name="ding" volume={0.45} />
      <Sfx at={l1.from} name="pop" volume={0.35} />
      <Sfx at={l2.from} name="pop" volume={0.35} />
    </div>
  );
}

export const SCENES = {
  intro: IntroScene,
  goal: GoalScene,
  score: ScoreScene,
  match: MatchScene,
  serve: ServeScene,
  court: CourtScene,
  faults: FaultsScene,
  outro: OutroScene,
} as const;

export { STAGE, font };
