import { AbsoluteFill, Html5Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, Mascot, Shuttle } from "./Mascot";
import { SCENES, STAGE, font } from "./scenes";
import { labels, type Lang } from "./script";
import { buildTimeline, clamp, isSpeaking, lineIndexAt, type TimedScene } from "./timeline";

export type RulesVideoProps = { lang: Lang };

function Background() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 15% 10%, #ffe3ec 0%, ${C.cream} 45%, #ffe9f0 100%)` }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <circle cx="1750" cy="120" r="260" fill={C.pink} opacity="0.25" />
        <circle cx="120" cy="980" r="220" fill={C.hot} opacity="0.12" />
        {Array.from({ length: 9 }, (_, i) => {
          const speed = 0.4 + random(`bg-s${i}`) * 0.6;
          const x = random(`bg-x${i}`) * 1920 + Math.sin(frame / 40 + i) * 30;
          const y = 1120 - ((frame * speed + random(`bg-y${i}`) * 1200) % 1240);
          return (
            <g key={i} opacity="0.12">
              <Shuttle x={x} y={y} rotate={-90 + Math.sin(frame / 30 + i) * 25} scale={2.2} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

function Header({ scene, local, lang }: { scene: TimedScene; local: number; lang: Lang }) {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: local, fps, config: { damping: 14 } });
  return (
    <div style={{ position: "absolute", top: 40, left: 70, right: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Img src={staticFile("logo.svg")} style={{ width: 92, height: 92 }} />
        <div style={{ fontFamily: font, fontWeight: 900, fontStyle: "italic", fontSize: 52, color: C.wine }}>
          <span style={{ color: C.hot }}>Her</span>Smash
        </div>
      </div>
      {scene.step > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            transform: `translateX(${(1 - enter) * 300}px)`,
            opacity: enter,
            fontFamily: font,
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 5, textTransform: "uppercase", color: C.magenta }}>
            {labels[lang].step} {scene.step}
          </div>
          <div
            style={{
              background: C.wine,
              color: C.pink,
              borderRadius: 999,
              padding: "14px 34px",
              fontWeight: 900,
              fontStyle: "italic",
              fontSize: 46,
              boxShadow: "0 18px 40px -22px rgba(90,15,45,0.8)",
            }}
          >
            {scene.title}
          </div>
        </div>
      )}
    </div>
  );
}

function Caption({ text, local }: { text: string; local: number }) {
  const { fps } = useVideoConfig();
  const s = spring({ frame: local, fps, config: { damping: 15, stiffness: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 330,
        right: 70,
        bottom: 56,
        minHeight: 150,
        display: "flex",
        alignItems: "center",
        background: C.wine,
        borderRadius: "48px 48px 48px 12px",
        padding: "26px 48px",
        boxShadow: "0 30px 60px -30px rgba(61,8,32,0.9)",
        transform: `translateY(${(1 - s) * 30}px)`,
        opacity: interpolate(s, [0, 0.4], [0, 1], clamp),
      }}
    >
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 48, lineHeight: 1.25, color: C.cream }}>
        {text.replace(/ ([!?:;])/g, "\u00a0$1")}
      </div>
    </div>
  );
}

export function RulesVideo({ lang }: RulesVideoProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeline = buildTimeline(lang);
  const scene = timeline.scenes.find((s) => frame >= s.from && frame < s.from + s.frames) ?? timeline.scenes.at(-1)!;
  const local = frame - scene.from;
  const lineIndex = lineIndexAt(scene, local);
  const line = scene.lines[lineIndex];
  const speaking = isSpeaking(line, local);
  const mouth = speaking ? 0.45 + 0.55 * Math.abs(Math.sin(local * 0.9)) : 0;
  const oops = (scene.id === "goal" && lineIndex >= 2) || (scene.id === "faults" && lineIndex === 4);
  const blink = frame % 105 < 4;
  const bob = Math.sin(frame / 9) * 10;
  const musicVolume = interpolate(frame, [0, 20, durationInFrames - 60, durationInFrames], [0, 0.09, 0.09, 0], clamp);

  return (
    <AbsoluteFill style={{ fontFamily: font }}>
      <Background />
      <Html5Audio src={staticFile("sfx/music.wav")} loop volume={musicVolume} />

      {timeline.scenes.map((s, i) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames} layout="none">
          {i > 0 && <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />}
          {s.lines.map((l) => (
            <Sequence key={l.file} from={l.from} layout="none">
              <Html5Audio src={staticFile(l.file)} volume={1} />
            </Sequence>
          ))}
        </Sequence>
      ))}

      <Header scene={scene} local={local} lang={lang} />

      <div
        style={{
          position: "absolute",
          left: 120,
          top: 180,
          width: STAGE.w,
          height: STAGE.h,
          opacity: interpolate(local, [0, 10, scene.frames - 8, scene.frames], [0, 1, 1, 0], clamp),
          transform: `scale(${interpolate(local, [0, 12], [0.94, 1], clamp)})`,
        }}
      >
        <Sequence key={scene.id} from={scene.from} durationInFrames={scene.frames} layout="none">
          <CurrentScene scene={scene} lang={lang} />
        </Sequence>
      </div>

      {line && <Caption key={`${scene.id}-${lineIndex}`} text={line.text} local={local - line.from} />}

      <div
        style={{
          position: "absolute",
          left: 60,
          bottom: 30,
          transform: `translateY(${bob}px) rotate(${Math.sin(frame / 13) * 4}deg) scaleY(${1 + mouth * 0.03})`,
          transformOrigin: "bottom center",
        }}
      >
        <Mascot size={240} mouth={mouth} blink={blink} mood={oops ? "oops" : "happy"} />
      </div>
    </AbsoluteFill>
  );
}

function CurrentScene({ scene, lang }: { scene: TimedScene; lang: Lang }) {
  const Scene = SCENES[scene.id];
  return <Scene scene={scene} labels={labels[lang]} lang={lang} />;
}
