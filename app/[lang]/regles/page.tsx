import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bubble, Mascot } from "@/components/rules/Mascot";
import { CourtScene, GoalScene, MatchScene, Quiz, ScoreScene, ServeScene } from "@/components/rules/Scenes";
import { isLocale, localize } from "@/lib/i18n";
import { getRules } from "@/lib/rules";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const r = getRules(lang);
  return { title: r.metaTitle, description: r.metaDescription };
}

export default async function RulesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const r = getRules(lang);

  const steps = [
    { title: r.goal.title, points: r.goal.points, bubble: r.goal.bubble, scene: <GoalScene label={r.goal.title} /> },
    { title: r.score.title, points: r.score.points, bubble: r.score.bubble, scene: <ScoreScene copy={r.score} /> },
    { title: r.match.title, points: r.match.points, bubble: r.match.bubble, scene: <MatchScene copy={r.match} /> },
    { title: r.serve.title, points: r.serve.points, bubble: r.serve.bubble, scene: <ServeScene copy={r.serve} /> },
    { title: r.court.title, points: r.court.points, bubble: r.court.bubble, scene: <CourtScene copy={r.court} /> },
  ];

  return (
    <>
      <section className="shuttle-bg">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1fr_auto]">
        <div>
          <p className="ribbon">{r.ribbon}</p>
          <h1 className="display mt-6 text-5xl text-wine sm:text-7xl">{r.title}</h1>
          <p className="mt-4 max-w-2xl text-muted">{r.intro}</p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <p className="rounded-2xl rounded-b-sm bg-wine px-5 py-3 font-semibold text-pink motion-safe:animate-pop">
            {r.hello}
          </p>
          <Mascot className="h-48 w-40 motion-safe:animate-bob" />
        </div>
        </div>
      </section>

      <section className="bg-wine">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="display text-4xl text-pink sm:text-5xl">{r.video.title}</h2>
            <p className="mt-3 text-cream/80">{r.video.text}</p>
            <a
              href={`/video/hersmash-rules-${lang}.mp4`}
              download
              className="mt-5 inline-flex rounded-full bg-pink px-5 py-2.5 text-sm font-semibold text-wine transition hover:bg-pink-hot"
            >
              {r.video.download}
            </a>
          </div>
          <video
            controls
            playsInline
            preload="none"
            poster={`/video/hersmash-rules-${lang}.jpg`}
            className="aspect-video w-full rounded-3xl bg-wine-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]"
          >
            <source src={`/video/hersmash-rules-${lang}.mp4`} type="video/mp4" />
          </video>
        </div>
      </section>

      <div className="bg-white">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-16 sm:px-6">
          {steps.map((step, i) => (
            <article
              key={step.title}
              className="grid items-center gap-8 rounded-[2rem] bg-blush p-6 sm:p-10 lg:grid-cols-2"
            >
              <div className={i % 2 ? "lg:order-2" : ""}>
                <p className="section-kicker">
                  {r.step} {i + 1}
                </p>
                <h2 className="display mt-2 text-4xl text-wine sm:text-5xl">{step.title}</h2>
                <ul className="mt-5 space-y-2 text-wine">
                  {step.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-pink-hot" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Bubble>{step.bubble}</Bubble>
                </div>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow-[0_20px_50px_-30px_rgba(90,15,45,0.5)] sm:p-6">
                {step.scene}
              </div>
            </article>
          ))}

          <article className="rounded-[2rem] bg-blush p-6 sm:p-10">
            <p className="section-kicker">
              {r.step} {steps.length + 1}
            </p>
            <h2 className="display mt-2 text-4xl text-wine sm:text-5xl">{r.faults.title}</h2>
            <div className="mt-4">
              <Bubble>{r.faults.bubble}</Bubble>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {r.faults.items.map((fault) => (
                <div key={fault.title} className="group rounded-3xl bg-white p-5 transition hover:-translate-y-1">
                  <span className="inline-block text-4xl motion-safe:group-hover:animate-wiggle" aria-hidden="true">
                    {fault.icon}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-wine">{fault.title}</h3>
                  <p className="mt-1 text-sm text-muted">{fault.text}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="display text-4xl text-wine sm:text-5xl">{r.quiz.title}</h2>
        <p className="mt-3 text-muted">{r.quiz.intro}</p>
        <div className="mt-8">
          <Quiz copy={r.quiz} />
        </div>
        <p className="mt-8 text-sm text-muted">{r.formatNote}</p>
      </section>

      <section className="bg-wine">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-16 text-center sm:px-6">
          <div className="rounded-full bg-cream p-4">
            <Mascot className="h-24 w-20 motion-safe:animate-bob" />
          </div>
          <h2 className="display text-5xl text-pink">{r.cta.title}</h2>
          <p className="max-w-xl text-cream/80">{r.cta.text}</p>
          <Link
            href={localize(lang, "/inscription")}
            className="mt-2 rounded-full bg-pink px-7 py-3 font-semibold text-wine transition hover:bg-pink-hot"
          >
            {r.cta.button}
          </Link>
        </div>
      </section>
    </>
  );
}
