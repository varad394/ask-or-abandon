import Link from "next/link";
import type { ReactNode } from "react";
import { ArchitectureDiagram } from "@/components/site/ArchitectureDiagram";
import { FlowDiagram } from "@/components/site/FlowDiagram";
import { Reveal } from "@/components/site/Reveal";
import { ChatMock, ControlMock, InlineMock } from "@/components/site/VariantMock";
import { VideoEmbed } from "@/components/site/VideoEmbed";
import { FIELDS } from "@/lib/fields";
import { ArmLegend, CiPlot, OverTimeChart, ResultsTable } from "@/components/site/ResultsCharts";
import {
  ARM_COLOR,
  ARMS,
  CONTROL_DROPOFF,
  CONVERTED_OVER_TIME,
  DURATION,
  ENROLLED_OVER_TIME,
  ERRORS,
  HELP_USED,
  ENROLLED,
  INLINE_DROPOFF,
  REPO,
  RESULTS_AS_OF,
  YOUTUBE_URL,
} from "@/lib/results";

const winner = ARMS.find((a) => a.key === "inline_help")!;
const chat = ARMS.find((a) => a.key === "ai_chat")!;
const control = ARMS.find((a) => a.key === "control")!;

/* ------------------------------------------------------------------ */
/* small building blocks                                               */
/* ------------------------------------------------------------------ */

function Eyebrow(props: { children: ReactNode; dark?: boolean }) {
  return (
    <p
      className={
        "text-xs font-semibold uppercase tracking-[0.18em] " +
        (props.dark ? "text-indigo-300" : "text-indigo-600")
      }
    >
      {props.children}
    </p>
  );
}

function SectionHead(props: { eyebrow: string; title: ReactNode; lead?: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <Reveal className={props.center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Eyebrow dark={props.dark}>{props.eyebrow}</Eyebrow>
      <h2
        className={
          "mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl " +
          (props.dark ? "text-white" : "text-slate-900")
        }
      >
        {props.title}
      </h2>
      {props.lead && (
        <p className={"mt-4 text-lg leading-relaxed " + (props.dark ? "text-slate-300" : "text-slate-600")}>
          {props.lead}
        </p>
      )}
    </Reveal>
  );
}

function Stat(props: { value: string; label: string; tone?: "good" | "neutral" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
      <div
        className={
          "text-3xl font-bold tracking-tight " + (props.tone === "good" ? "text-emerald-600" : "text-slate-900")
        }
      >
        {props.value}
      </div>
      <div className="mt-1 text-sm text-slate-600">{props.label}</div>
    </div>
  );
}

function Icon(props: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={props.className ?? "h-5 w-5"} aria-hidden="true">
      <path d={props.d} />
    </svg>
  );
}

const ICONS = {
  wall: "M4 20V8l8-4 8 4v12M4 12h16M4 16h16M9 8v4M15 8v4M12 12v4",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6",
  scale: "M12 4v16M5 8h14M5 8l-3 7a4 4 0 006 0L5 8zM19 8l-3 7a4 4 0 006 0l-3-7M8 20h8",
  play: "M8 5.5v13l11-6.5z",
  form: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
  bug: "M9 9h6v8a3 3 0 01-6 0zM12 5a3 3 0 013 3H9a3 3 0 013-3zM4 13h5M15 13h5M5 8l3 2M19 8l-3 2M5 19l3-2M19 19l-3-2",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  cpu: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function Landing() {
  const maxDrop = Math.max(...Object.values(CONTROL_DROPOFF));

  return (
    <main>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-indigo-200/60 via-fuchsia-100/50 to-transparent blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live Flagsmith experiment · WeMakeDevs hackathon, Track 1
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-balance text-slate-900 sm:text-5xl lg:text-[3.4rem]">
              Ask for help, or{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">abandon</span>{" "}
              the form?
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Every product is adding AI to every screen. We tested whether it actually gets people through a
              confusing onboarding form, and which kind of help works: <b className="text-slate-800">inline tips</b>{" "}
              or an <b className="text-slate-800">AI chat assistant</b>. A real Flagsmith experiment decides.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/try"
                className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
              >
                Try the live experiment
                <Icon d={ICONS.arrow} className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#results"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
              >
                See the results
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              You’ll be randomly given one of three versions of the form. Nothing you type is stored.
            </p>
          </div>

          <div className="lg:pl-4">
            <VideoEmbed />
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Demo · problem → workflow → live app → Flagsmith results</span>
              <a href={YOUTUBE_URL} className="font-medium text-indigo-600 hover:underline">
                Open on YouTube ↗
              </a>
            </div>
          </div>
        </div>

        {/* headline numbers */}
        <div className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Stat value={String(ENROLLED.total)} label="visitors enrolled across 3 variants" />
            <Stat value={`+${winner.lift}%`} label="completion lift with inline help" tone="good" />
            <Stat value={`${winner.chanceToBeatControl}%`} label="chance inline help beats control" tone="good" />
            <Stat value={`${winner.errorsChangePct!.toFixed(0)}%`} label="validation errors with inline help" tone="good" />
          </Reveal>
          <p className="mt-3 text-xs text-slate-500">
            Flagsmith Experimentation results, {RESULTS_AS_OF}. {ENROLLED.simulated} simulated visitors and{" "}
            {ENROLLED.real} real visitor; see <a href="#results" className="underline">how traffic was generated</a>.
          </p>
        </div>
      </section>

      {/* ============================== WHY ============================== */}
      <section id="why" className="border-t border-slate-200 bg-slate-50/70 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead
            eyebrow="Why onboarding friction matters"
            title="Onboarding is where products quietly lose the users they already won"
            lead="A visitor who opens your sign-up form has already decided to try you. Every field they don’t understand is a chance for them to leave, and most teams never see which field did it."
          />

          <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="space-y-5">
              {[
                {
                  icon: ICONS.wall,
                  title: "Jargon is a wall",
                  body: "Statement descriptor. Business registration number. Business structure. New merchants meet these words for the first time at the exact moment they’ve committed to signing up.",
                },
                {
                  icon: ICONS.spark,
                  title: "AI is being bolted on by reflex",
                  body: "Assistants are appearing on every screen. Few teams measure whether one moves completion, or whether a plain tooltip would have done better for less cost and latency.",
                },
                {
                  icon: ICONS.scale,
                  title: "Opinions don’t ship, experiments do",
                  body: "Put the options behind one feature flag, measure the same events in every version, set the decision rule before looking, and let the data choose.",
                },
              ].map((c, i) => (
                <Reveal key={c.title} delay={i * 90}>
                  <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon d={c.icon} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{c.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{c.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold text-slate-900">Where people gave up on the plain form</h3>
                <span className="shrink-0 text-xs text-slate-500">abandonments per field</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Plain-form arm, simulator log (207 simulated visitors).{" "}
                <span className="inline-flex items-center gap-1 align-middle">
                  <span className="inline-block h-3 w-0.5 rounded-full bg-emerald-600" /> same field with inline help
                </span>
              </p>
              <ul className="mt-6 space-y-3.5">
                {FIELDS.map((f, i) => {
                  const v = CONTROL_DROPOFF[f.id];
                  const after = INLINE_DROPOFF[f.id];
                  const hot = v >= 15;
                  return (
                    <li key={f.id} className="grid grid-cols-[9.5rem_1fr_2rem] items-center gap-3 text-sm">
                      <span className={hot ? "font-semibold text-slate-900" : "text-slate-600"}>{f.label}</span>
                      <span className="relative h-3 rounded-full bg-slate-100">
                        <span
                          className={"bar-h absolute inset-y-0 left-0 rounded-full " + (hot ? "bg-rose-500" : "bg-indigo-400")}
                          style={{ ["--v" as string]: `${(v / maxDrop) * 100}%`, ["--d" as string]: `${0.15 + i * 0.07}s` }}
                        />
                        <span
                          className="absolute -inset-y-1 w-0.5 rounded-full bg-emerald-600"
                          style={{ left: `calc(${(after / maxDrop) * 100}% - 1px)` }}
                          title={`With inline help: ${after}`}
                        />
                      </span>
                      <span className={"text-right tabular-nums " + (hot ? "font-semibold text-rose-600" : "text-slate-500")}>{v}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">
                The two jargon-heaviest fields caused <b>{CONTROL_DROPOFF.statement_descriptor + CONTROL_DROPOFF.registration_number}</b> of{" "}
                {Object.values(CONTROL_DROPOFF).reduce((a, b) => a + b, 0)} abandonments. With inline help, those two fields lost{" "}
                <b>{INLINE_DROPOFF.statement_descriptor + INLINE_DROPOFF.registration_number}</b>.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== EXPERIMENT ============================== */}
      <section id="experiment" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead
            eyebrow="The experiment"
            title="One flag. Three experiences. One question."
            lead={
              <>
                A Flagsmith multivariate flag, <code className="rounded bg-slate-100 px-1.5 py-0.5 text-base text-slate-800">onboarding_assist</code>,
                puts each visitor in one version of the same 7-field merchant onboarding form. Fields, copy and validation
                are identical; only the help differs.
              </>
            }
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { key: "control", split: "34%", title: "Plain form", body: "The baseline. No help beyond placeholders.", mock: <ControlMock />, ring: "ring-slate-200", chip: "bg-slate-100 text-slate-700" },
              { key: "inline_help", split: "33%", title: "Inline ⓘ help", body: "A plain-language tip, an example and the common mistake next to every field, plus ✨ Explain for my business (AI).", mock: <InlineMock />, ring: "ring-indigo-200", chip: "bg-indigo-50 text-indigo-700" },
              { key: "ai_chat", split: "33%", title: "AI chat assistant", body: "A floating Claude-powered Setup Assistant that knows which field you’re on and answers questions about it.", mock: <ChatMock />, ring: "ring-fuchsia-200", chip: "bg-fuchsia-50 text-fuchsia-700" },
            ].map((v, i) => (
              <Reveal key={v.key} delay={i * 100}>
                <article className={"flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 " + v.ring}>
                  <div className="h-44 border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">{v.mock}</div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between">
                      <code className={"rounded-md px-2 py-0.5 text-xs font-semibold " + v.chip}>{v.key}</code>
                      <span className="text-xs font-medium text-slate-500">{v.split} of visitors</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-slate-900">{v.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{v.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <Reveal className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Hypothesis</h3>
              <p className="mt-3 text-lg leading-relaxed text-slate-800">
                “Contextual help on jargon-heavy fields increases onboarding completion compared with the plain form, and{" "}
                <b>inline help beats chat</b>, because it’s visible at the moment of confusion and needs no typing.”
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                {[
                  ["Primary", "onboarding_completed", "bg-indigo-600 text-white"],
                  ["Guardrail", "validation_error", "bg-amber-100 text-amber-900"],
                  ["Secondary", "onboarding_duration_seconds", "bg-slate-200 text-slate-800"],
                  ["Diagnostic", "help_used", "bg-slate-200 text-slate-800"],
                ].map(([role, ev, cls]) => (
                  <span key={ev} className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1 " + cls}>
                    <b className="font-semibold">{role}</b>
                    <code>{ev}</code>
                  </span>
                ))}
              </div>
            </Reveal>
            <Reveal delay={100} className="rounded-2xl bg-slate-900 p-6 text-white">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Decision rule, set before launch</h3>
              <ol className="mt-4 space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">1</span>
                  <span>At least a <b>95% chance to beat control</b> on onboarding completion</span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">2</span>
                  <span>And <b>validation errors don’t go up</b></span>
                </li>
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-700 text-xs font-bold text-slate-300">✕</span>
                  <span className="text-slate-300">Otherwise: inconclusive, keep running, ship nothing</span>
                </li>
              </ol>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== HOW / ARCHITECTURE (dark band) ============================== */}
      <div className="relative overflow-hidden bg-slate-950">
        <div
          className="pointer-events-none absolute -left-40 top-20 h-[500px] w-[700px] rounded-full bg-indigo-600/20 blur-3xl"
          aria-hidden="true"
        />
        <section id="how" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead
              dark
              eyebrow="How it works"
              title="From a page view to a shipping decision"
              lead="Flagsmith assigns the variant and records the exposure before anything else happens. Every version sends the same events. The warehouse turns them into Bayesian results, and the winner ships by changing the flag, with no redeploy."
            />
            <Reveal className="mt-12 rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-6">
              <div className="overflow-x-auto">
                <div className="min-w-[860px]">
                  <FlowDiagram />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500 sm:hidden">Swipe to see the whole flow →</p>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["1 · Assign", "useExperiment('onboarding_assist') buckets the anonymous identity and records the exposure on render."],
                ["2 · Track", "trackEvent sends validation_error, help_used, onboarding_completed and duration; flushEvents before leaving."],
                ["3 · Analyse", "Flagsmith’s managed warehouse computes lift, 95% credible intervals and chance to beat control."],
                ["4 · Decide", "The pre-registered rule picks the winner, and End Experiment rolls it out through the same flag."],
              ].map(([t, b], i) => (
                <Reveal key={t} delay={i * 80} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <h3 className="text-sm font-semibold text-white">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{b}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="architecture" className="relative border-t border-white/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead
              dark
              eyebrow="Architecture"
              title="What talks to what"
              lead="A Next.js app on Vercel, Flagsmith Cloud for flags, events and analysis, Claude behind a server route, and a traffic simulator using the same Flagsmith APIs as real visitors."
            />
            <Reveal className="mt-12 rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-6">
              <div className="overflow-x-auto">
                <div className="min-w-[860px]">
                  <ArchitectureDiagram />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500 sm:hidden">Swipe to see the whole diagram →</p>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                ["Privacy by design", "The AI route never receives the email or registration number, and it’s rate-limited per IP. Form values are never stored."],
                ["Same APIs for simulated traffic", "The simulator asks Flagsmith for each visitor’s variant and sends real events. Only the behaviour is modelled, in behavior-model.ts."],
                ["Set up from the terminal", "The flag, its variations, the 4 metrics and the experiment were created and started with the Flagsmith CLI and REST API."],
              ].map(([t, b], i) => (
                <Reveal key={t} delay={i * 80} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="font-semibold text-white">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{b}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ============================== RESULTS ============================== */}
      <section id="results" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead
            eyebrow="Results"
            title={
              <>
                Inline help won. <span className="text-slate-400">The chat came close.</span>
              </>
            }
            lead={`${ENROLLED.total} visitors enrolled. Inline help raised completion from ${control.completionPct}% to ${winner.completionPct}% and cut validation errors by ${Math.abs(winner.errorsChangePct!).toFixed(0)}%, clearing the 95% bar. The AI chat helped too, but stopped at ${chat.chanceToBeatControl}%. Every chart below is drawn from Flagsmith’s results for experiment 3102.`}
          />

          {/* ---- scorecards (Flagsmith results header) ---- */}
          <Reveal className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              { label: "Users enrolled", value: String(ENROLLED.total), sub: `${control.enrolled} · ${winner.enrolled} · ${chat.enrolled} per variant` },
              { label: "Winning variation", value: "inline_help", sub: "primary metric: completion", mono: true, good: true },
              { label: "Chance to be best", value: `${winner.chanceToBeatControl}%`, sub: "bar to ship: 95%", good: true },
              { label: "Lift vs control", value: `+${winner.lift}%`, sub: `${control.completionPct}% → ${winner.completionPct}% completion`, good: true },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs font-medium text-slate-500">{c.label}</div>
                <div className={"mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl " + (c.good ? "text-emerald-600" : "text-slate-900") + (c.mono ? " font-mono text-xl sm:text-2xl" : "")}>
                  {c.value}
                </div>
                <div className="mt-1 text-xs text-slate-500">{c.sub}</div>
              </div>
            ))}
          </Reveal>

          {/* ---- analysis: primary metric ---- */}
          <Reveal className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">Primary</span>
                <h3 className="font-semibold text-slate-900">Onboarding completion</h3>
                <code className="hidden text-xs text-slate-500 sm:inline">onboarding_completed · occurrence ↑</code>
              </div>
              <ArmLegend />
            </div>
            <div className="grid gap-8 p-6 lg:grid-cols-[0.9fr_1.1fr] [&>*]:min-w-0">
              <div>
                <h4 className="text-sm font-semibold text-slate-800">Completion rate</h4>
                <p className="text-xs text-slate-500">share of enrolled visitors who finished</p>
                <div className="mt-5 flex h-52 items-end justify-around gap-4 border-b border-slate-200">
                  {ARMS.map((a, i) => (
                    <div key={a.key} className="flex h-full w-full max-w-24 flex-col items-center justify-end">
                      <span className="mb-1.5 text-lg font-bold tabular-nums" style={{ color: a.key === "inline_help" ? "#059669" : "#1e293b" }}>
                        {a.completionPct.toFixed(1)}%
                      </span>
                      <span
                        className="bar-v w-full rounded-t-lg"
                        style={{
                          background: `linear-gradient(to top, ${ARM_COLOR[a.key]}, ${ARM_COLOR[a.key]}99)`,
                          ["--v" as string]: `${((a.completionPct - 40) / 40) * 100}%`,
                          ["--d" as string]: `${0.2 + i * 0.15}s`,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-around gap-4 text-center text-[11px] text-slate-500">
                  {ARMS.map((a) => (
                    <div key={a.key} className="w-full max-w-24">
                      <code className="font-semibold text-slate-700">{a.key}</code>
                      <div>
                        {a.completed}/{a.enrolled}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">Axis starts at 40%.</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800">Lift vs control, with 95% credible interval</h4>
                <p className="text-xs text-slate-500">dot = most likely lift · bar = where the true lift probably lies</p>
                <div className="mt-4">
                  <CiPlot
                    id="ci-completion"
                    better="higher"
                    domain={[-10, 30]}
                    ticks={[-10, 0, 10, 20, 30]}
                    rows={[
                      { key: "control", lift: null },
                      { key: "ai_chat", lift: chat.lift!, ci: chat.ci },
                      { key: "inline_help", lift: winner.lift!, ci: winner.ci },
                    ]}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Both intervals still touch zero on the left, which is why Flagsmith reports a <b>probability</b> of winning rather than
                  a certainty: {winner.chanceToBeatControl}% for inline help, {chat.chanceToBeatControl}% for chat.
                </p>
              </div>
            </div>
            <div className="border-t border-slate-100">
              <ResultsTable />
            </div>
          </Reveal>

          {/* ---- over time ---- */}
          <div className="mt-5 grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
            {[
              { id: "conv", title: "Conversions over time", sub: "cumulative visitors who completed onboarding", series: CONVERTED_OVER_TIME, yMax: 160, yTicks: [0, 40, 80, 120, 160] },
              { id: "enrol", title: "Enrolment over time", sub: "cumulative visitors exposed to each variant", series: ENROLLED_OVER_TIME, yMax: 220, yTicks: [0, 55, 110, 165, 220] },
            ].map((c, i) => (
              <Reveal key={c.id} delay={i * 100} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    <p className="text-xs text-slate-500">{c.sub} · UTC, 29–30 Nov</p>
                  </div>
                  <ArmLegend />
                </div>
                <div className="mt-4">
                  <OverTimeChart
                    id={c.id}
                    title={c.title}
                    series={c.series}
                    yMax={c.yMax}
                    yTicks={c.yTicks}
                    annotations={[
                      { at: 0, label: "smoke + wave 1" },
                      { at: 5, label: "waves 2 + 3" },
                    ]}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {c.id === "enrol"
                    ? `Final split ${control.enrolled} / ${winner.enrolled} / ${chat.enrolled}: within a few visitors of the 34 / 33 / 33 target, no sample-ratio mismatch.`
                    : "Traffic arrived in waves, so the lines step up when a wave lands. Inline help pulled ahead in the second batch."}
                </p>
              </Reveal>
            ))}
          </div>

          {/* ---- guardrail / secondary / diagnostic ---- */}
          <div className="mt-5 grid gap-5 lg:grid-cols-3 [&>*]:min-w-0">
            <Reveal className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">Guardrail</span>
                <h3 className="font-semibold text-slate-900">Validation errors</h3>
                <code className="hidden text-xs text-slate-500 sm:inline">validation_error · count ↓</code>
                <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">held ✓</span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {(["control", "inline_help", "ai_chat"] as const).map((k) => (
                  <div key={k} className="min-w-0 rounded-xl bg-slate-50 px-3 py-3 sm:px-4">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: ARM_COLOR[k] }} />
                      <code className="truncate">{k}</code>
                    </div>
                    <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {ERRORS.perVisitor[k].toFixed(2)}
                      <span className="ml-1 hidden text-xs font-normal text-slate-500 sm:inline">/ visitor</span>
                    </div>
                    {k !== "control" && (
                      <div className="text-xs font-semibold tabular-nums text-emerald-600">{ERRORS.lift[k].toFixed(1)}% vs control</div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <CiPlot
                  id="ci-errors"
                  better="lower"
                  domain={[-60, 20]}
                  ticks={[-60, -40, -20, 0, 20]}
                  rows={[
                    { key: "control", lift: null },
                    { key: "ai_chat", lift: ERRORS.lift.ai_chat, ci: ERRORS.ci.ai_chat },
                    { key: "inline_help", lift: ERRORS.lift.inline_help, ci: ERRORS.ci.inline_help },
                  ]}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Both help variants cut errors, each with at least a {Math.min(ERRORS.chanceBetter.inline_help, ERRORS.chanceBetter.ai_chat)}% probability. The guardrail
                held, so the completion win is allowed to ship.
              </p>
            </Reveal>

            <Reveal delay={100} className="flex flex-col gap-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Secondary</span>
                  <h3 className="font-semibold text-slate-900">Time to finish</h3>
                </div>
                <ul className="mt-4 space-y-2 text-sm">
                  {ARMS.map((a) => {
                    const s = DURATION.sumSeconds[a.key] / a.completed;
                    return (
                      <li key={a.key} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-2">
                        <code className="text-slate-700">{a.key}</code>
                        <span className="relative h-2 rounded-full bg-slate-100">
                          <span className="bar-h absolute inset-y-0 left-0 rounded-full" style={{ background: ARM_COLOR[a.key], ["--v" as string]: `${(s / 110) * 100}%` }} />
                        </span>
                        <span className="text-right tabular-nums text-slate-800">{s.toFixed(0)}s</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Mean per <b>finisher</b>: inline help costs about{" "}
                  {((DURATION.sumSeconds.inline_help / winner.completed / (DURATION.sumSeconds.control / control.completed) - 1) * 100).toFixed(0)}% more time. Flagsmith’s
                  per-visitor mean shows +{DURATION.flagsmithLift.inline_help}%, because non-finishers count as zero and inline help had more
                  finishers.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Diagnostic</span>
                  <h3 className="font-semibold text-slate-900">Help used</h3>
                </div>
                <div className="mt-3 flex items-end gap-6">
                  <div>
                    <div className="text-2xl font-bold tabular-nums" style={{ color: ARM_COLOR.inline_help }}>{HELP_USED.inline_help}</div>
                    <code className="text-xs text-slate-500">inline_help</code>
                  </div>
                  <div>
                    <div className="text-2xl font-bold tabular-nums" style={{ color: ARM_COLOR.ai_chat }}>{HELP_USED.ai_chat}</div>
                    <code className="text-xs text-slate-500">ai_chat</code>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Help that’s already on the page got used {(HELP_USED.inline_help / HELP_USED.ai_chat).toFixed(1)}× as often as help you have to
                  open and type into.
                </p>
              </div>
            </Reveal>
          </div>

          {/* ---- decision ---- */}
          <div className="mt-5 grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <Reveal className="flex gap-4 rounded-2xl bg-emerald-600 p-6 text-white shadow-lg shadow-emerald-600/20">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15">
                <Icon d={ICONS.flag} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Decision: ship inline_help</h3>
                <p className="mt-1 text-sm leading-relaxed text-emerald-50">
                  It passes both parts of the rule: {winner.chanceToBeatControl}% chance to beat control on completion, and fewer validation
                  errors. It rolls out to everyone through the same flag. Visible help beat help you have to ask for.
                </p>
              </div>
            </Reveal>
            <Reveal delay={100} className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-relaxed text-amber-950">
              <h3 className="font-semibold">Read this honestly</h3>
              <p className="mt-1">
                {ENROLLED.simulated} of {ENROLLED.total} visitors were simulated: Flagsmith assigned their variants and received real events,
                but their behaviour comes from a{" "}
                <a href={`${REPO}/blob/main/web/scripts/behavior-model.ts`} className="font-medium underline">
                  documented model
                </a>
                . The win is just over the bar, and results were checked while traffic arrived. Next step: rerun on real traffic.
              </p>
            </Reveal>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Source: Flagsmith Experimentation, experiment 3102, results as of {RESULTS_AS_OF}.{" "}
            <a href={`${REPO}/tree/main/docs/screenshots`} className="underline">
              See the original Flagsmith screenshots
            </a>
            .
          </p>
        </div>
      </section>

      {/* ============================== RESOURCES ============================== */}
      <section id="resources" className="border-t border-slate-200 bg-slate-50/70 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead
            eyebrow="Resources"
            title="Explore it yourself"
            lead="Take part in the live experiment, check which variant you got, or dig into the code, the data and the write-up."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <Reveal>
              <Link
                href="/try"
                className="group flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 p-7 text-white shadow-xl shadow-indigo-600/20 transition hover:-translate-y-0.5"
              >
                <div>
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
                    <Icon d={ICONS.form} />
                  </div>
                  <h3 className="mt-5 text-2xl font-bold">Take the live experiment</h3>
                  <p className="mt-2 max-w-md text-indigo-100">
                    Fill in the Acme Pay onboarding form. Flagsmith puts you in one of the three versions, and your visit counts as
                    real traffic.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold">
                  Open the form <Icon d={ICONS.arrow} className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
            <Reveal delay={100}>
              <Link
                href="/try?debug=1"
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300"
              >
                <div>
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white">
                    <Icon d={ICONS.bug} />
                  </div>
                  <h3 className="mt-5 text-2xl font-bold text-slate-900">See your variant</h3>
                  <p className="mt-2 max-w-md text-slate-600">
                    The same form with a debug badge showing your identity and assigned variant. Press <b>new visitor ↻</b> to be
                    bucketed again and see all three versions.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-indigo-600">
                  Open with debug badge <Icon d={ICONS.arrow} className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: ICONS.play, title: "Demo video", body: "2:34 walkthrough on YouTube", href: YOUTUBE_URL },
              { icon: ICONS.doc, title: "Experiment write-up", body: "Hypothesis, metrics, decision rule, traffic", href: "/experiment", internal: true },
              { icon: ICONS.code, title: "Source code", body: "Next.js app, simulator and docs on GitHub", href: REPO },
              { icon: ICONS.chart, title: "Results & screenshots", body: "Flagsmith results screens and the README write-up", href: `${REPO}#results` },
              { icon: ICONS.cpu, title: "Behaviour model", body: "Assumptions behind the simulated visitors", href: `${REPO}/blob/main/web/scripts/behavior-model.ts` },
              { icon: ICONS.book, title: "Flagsmith Experimentation", body: "The docs for the features used here", href: "https://docs.flagsmith.com/experimentation" },
            ].map((r, i) => {
              const inner = (
                <>
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon d={r.icon} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {r.title} <span className="text-slate-400 transition group-hover:text-indigo-600">{r.internal ? "→" : "↗"}</span>
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-600">{r.body}</p>
                  </div>
                </>
              );
              const cls = "group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md";
              return (
                <Reveal key={r.title} delay={i * 60}>
                  {r.internal ? (
                    <Link href={r.href} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <a href={r.href} className={cls} target="_blank" rel="noreferrer">
                      {inner}
                    </a>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
