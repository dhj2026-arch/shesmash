import { Composition } from "remotion";
import { RulesVideo } from "./RulesVideo";
import { FPS, buildTimeline } from "./timeline";

export function Root() {
  return (
    <>
      {(["fr", "en"] as const).map((lang) => (
        <Composition
          key={lang}
          id={`rules-${lang}`}
          component={RulesVideo}
          defaultProps={{ lang }}
          durationInFrames={buildTimeline(lang).frames}
          fps={FPS}
          width={1920}
          height={1080}
        />
      ))}
    </>
  );
}
