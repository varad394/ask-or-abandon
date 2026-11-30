<div align="center">

# 🅰️/🅱️ Ask or Abandon

### Does AI help actually get people through onboarding, and which kind works?

A real **[Flagsmith Experimentation](https://docs.flagsmith.com/experimentation)** A/B/C test of *inline tips* vs an *AI chat assistant* on a confusing sign-up form.

[![Live site](https://img.shields.io/badge/▶_live_site-ask--or--abandon.vercel.app-4f46e5?style=for-the-badge)](https://ask-or-abandon.vercel.app)
[![Take the experiment](https://img.shields.io/badge/🧪_take_the_experiment-/try-10b981?style=for-the-badge)](https://ask-or-abandon.vercel.app/try)
[![Demo video](https://img.shields.io/badge/🎬_demo-2:34-ff0000?style=for-the-badge)](https://youtu.be/Xmyn9IoVmWk)

![Flagsmith](https://img.shields.io/badge/Flagsmith-Experimentation-6633ff?logo=flagsmith&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![Claude](https://img.shields.io/badge/Claude-Opus_5.5-d97757?logo=anthropic&logoColor=white)
![Vercel](https://img.shields.io/badge/deployed_on-Vercel-000?logo=vercel)
![Track](https://img.shields.io/badge/WeMakeDevs_×_Flagsmith-Track_1:_Test_Something_Real-f59e0b)
![License](https://img.shields.io/badge/license-Apache_2.0-blue)

<a href="https://ask-or-abandon.vercel.app"><img src="docs/assets/hero.jpg" alt="The Ask or Abandon landing page" width="900"></a>

</div>

---

## ⚡ The 10-second version

<table>
<tr>
<td align="center" width="25%"><h2>631</h2>visitors enrolled</td>
<td align="center" width="25%"><h2>+13.3%</h2>completion with inline help</td>
<td align="center" width="25%"><h2>96%</h2>chance it beats the plain form</td>
<td align="center" width="25%"><h2>−39%</h2>validation errors</td>
</tr>
</table>

> [!IMPORTANT]
> **Inline ⓘ help won.** It lifted onboarding completion from **64.4% → 73.0%** and passed our pre-registered rule (≥ 95% chance to beat control, errors not up). The AI chat helped too (**+11.2%**) but stopped at **93%**, just under the bar. *Visible help beat help you have to ask for.*

**Jump to:** [🎬 Demo](#demo) · [🤔 Why](#why) · [🧪 Experiment](#experiment) · [🔀 How it works](#how) · [🏗️ Architecture](#architecture) · [📊 Results](#results) · [🚀 Run it](#run) · [❓ FAQ](#faq)

---

<a id="demo"></a>

## 🎬 See it in action

<table>
<tr>
<td width="55%" valign="top">

**Try it yourself in 30 seconds**

1. Open **[ask-or-abandon.vercel.app/try](https://ask-or-abandon.vercel.app/try)**. Flagsmith drops you into one of three versions.
2. Want to see which one? Use **[/try?debug=1](https://ask-or-abandon.vercel.app/try?debug=1)** and press **new visitor ↻** to get bucketed again.
3. Fill in the form with made-up values. Your completion counts as real traffic in the experiment.

**Or watch the 2:34 demo** 👇

<a href="https://youtu.be/Xmyn9IoVmWk"><img src="https://img.youtube.com/vi/Xmyn9IoVmWk/hqdefault.jpg" alt="Watch the demo on YouTube" width="100%"></a>

</td>
<td width="45%" valign="top">

**The three versions, live** (GIF, sped up)

<img src="docs/assets/demo-variants.gif" alt="Plain form, then inline help popover, then validation error, submit, and the AI chat assistant" width="100%">

</td>
</tr>
</table>

---

<a id="why"></a>

## 🤔 Why this matters

A visitor who opens your sign-up form has **already decided to try you**. Every field they don't understand is a chance for them to leave, and most teams never find out which field did it.

| | |
|---|---|
| 🧱 **Jargon is a wall** | *Statement descriptor. Business registration number. Business structure.* New merchants meet these words at the exact moment they've committed to signing up. |
| ✨ **AI is bolted on by reflex** | Assistants are appearing on every screen. Few teams check whether one moves completion, or whether a plain tooltip would have done better for less cost and latency. |
| ⚖️ **Opinions don't ship, experiments do** | Put the options behind **one feature flag**, measure **the same events** in every version, set the **decision rule before looking**, and let the data choose. |

In the plain-form arm, the two jargon-heaviest fields caused **37 of 63** abandonments (simulator log). With inline help, those two fields lost **18**.

---

<a id="experiment"></a>

## 🧪 The experiment

**One flag. Three experiences. One question.** The Flagsmith multivariate flag `onboarding_assist` puts every visitor in one version of the same 7-field *Acme Pay* merchant onboarding form. Fields, copy and validation are identical; **only how help is delivered differs**.

| | Variant | Split | What the visitor sees |
|---|---|---|---|
| ⬜ | `control` | 34% | The plain form |
| 🟩 | `inline_help` | 33% | An ⓘ next to every field: a plain-language tip, an example, the common mistake, and **✨ Explain for my business** (AI) |
| 🟪 | `ai_chat` | 33% | A floating **Setup Assistant** (Claude) that knows which field you're on and answers questions about it |

> [!NOTE]
> **Hypothesis:** contextual help on jargon-heavy fields increases onboarding completion compared with the plain form, and **inline help beats chat**, because it's visible at the moment of confusion and needs no typing.

| Role | Metric | Event | Aggregation |
|---|---|---|---|
| 🎯 **Primary** | Onboarding completion | `onboarding_completed` | Occurrence ↑ |
| 🛡️ Guardrail | Validation errors | `validation_error` | Count ↓ |
| ⏱️ Secondary | Time to complete | `onboarding_duration_seconds` | Mean ↓ |
| 🔍 Diagnostic | Help used | `help_used` | Count |

> [!TIP]
> **Decision rule, set before launch:** ship a variant only if it has **≥ 95% chance to beat control** on completion **and validation errors don't go up**. Otherwise it's inconclusive: keep running, ship nothing.

---

<a id="how"></a>

## 🔀 How it works

```mermaid
flowchart LR
    V(["👤 Visitor<br/>anonymous identity"]) --> F{{"🚩 onboarding_assist<br/>100% rollout · 34/33/33"}}
    F -->|34%| C["⬜ control<br/>plain form"]
    F -->|33%| I["🟩 inline_help<br/>ⓘ tips + ✨ explain"]
    F -->|33%| A["🟪 ai_chat<br/>Claude assistant"]
    C & I & A --> E[/"📨 Events → Flagsmith<br/>exposure · completed · validation_error<br/>help_used · duration"/]
    E --> W[("🗄️ Managed warehouse")]
    W --> B["📊 Bayesian results<br/>lift · 95% CI · chance to beat control"]
    B --> D{"⚖️ ≥ 95% and<br/>errors not up?"}
    D -->|yes| S(["🚀 Ship the winner<br/>with the same flag"])
    D -->|no| K(["⏳ Keep running"])
    S -.->|End Experiment → serve inline_help| F

    classDef win fill:#d1fae5,stroke:#10b981,color:#064e3b
    classDef chat fill:#fae8ff,stroke:#d946ef,color:#701a75
    classDef flag fill:#e0e7ff,stroke:#6366f1,color:#312e81
    class I,S win
    class A chat
    class F flag
```

<details>
<summary><b>📨 What happens during one visit (sequence diagram)</b></summary>

```mermaid
sequenceDiagram
    autonumber
    actor U as Visitor
    participant App as Next.js app (/try)
    participant FS as Flagsmith
    participant AI as /api/assist → Claude
    U->>App: open the form
    App->>FS: identify(anonymous id) + useExperiment('onboarding_assist')
    FS-->>App: variant = inline_help
    App->>FS: exposure event (recorded on render)
    U->>App: opens ⓘ on "Statement descriptor"
    App->>FS: trackEvent('help_used')
    opt ✨ Explain for my business
        App->>AI: field + business type (never email / reg. number)
        AI-->>App: short tailored explanation
    end
    U->>App: types an invalid registration number
    App->>FS: trackEvent('validation_error')
    U->>App: submit ✅
    App->>FS: trackEvent('onboarding_completed') + duration
    App->>FS: flushEvents() before leaving
```

</details>

---

<a id="architecture"></a>

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph People["People & tools"]
        U["👤 Visitor"]
        SIM["⚙️ Traffic simulator<br/>@flagsmith/nodejs<br/>630 visitors · 4 waves"]
        CLI["⌨️ Flagsmith CLI + REST API"]
    end
    subgraph Vercel["▲ Vercel"]
        APP["Next.js 16 app<br/>FlagsmithProvider · useExperiment<br/>trackEvent · flushEvents"]
        API["/api/assist<br/>rate-limited · no PII"]
    end
    subgraph FSC["🚩 Flagsmith Cloud"]
        EDGE["Edge API<br/>flags & identities"]
        EV["Events API"]
        WH[("Managed warehouse")]
        EXP["Experiment 3102<br/>Bayesian analysis"]
    end
    CL["🤖 Claude API<br/>mock mode without a key"]

    U --> APP
    APP -->|variant| EDGE
    APP -->|events| EV
    APP --> API --> CL
    SIM -->|getExperimentFlag| EDGE
    SIM -->|trackEvent| EV
    CLI -.->|flag · metrics · experiment| EXP
    EV --> WH --> EXP
```

<details>
<summary><b>🖼️ The animated versions from the live site</b></summary>
<br>

| How it works | Architecture |
|---|---|
| <img src="docs/assets/how.jpg" alt="Animated workflow diagram"> | <img src="docs/assets/architecture.jpg" alt="Animated architecture diagram"> |

The live versions animate: see [ask-or-abandon.vercel.app/#how](https://ask-or-abandon.vercel.app/#how).

</details>

---

<a id="results"></a>

## 📊 Results

> Source: Flagsmith Experimentation, experiment **3102**, results as of **30 Nov 2026, 02:54 UTC**. 631 identities enrolled: 630 simulated (smoke 30 + three waves of 200) and 1 real visitor.

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#10b981"}}}}%%
xychart-beta
    title "Onboarding completion by variant (%)"
    x-axis ["control", "inline_help", "ai_chat"]
    y-axis "Completed onboarding (%)" 50 --> 80
    bar [64.4, 73.0, 71.6]
```

| Variant | Exposures | Completed | Completion | Lift vs control | 95% credible interval | Chance to beat control |
|---|---:|---:|---:|---:|:---:|---:|
| ⬜ `control` | 208 | 134 | 64.4% | — | — | — |
| 🟩 **`inline_help`** 🏆 | 215 | 157 | **73.0%** | **+13.3%** | [−1.4%, +28.1%] | **96.2%** ✅ |
| 🟪 `ai_chat` | 208 | 149 | 71.6% | +11.2% | [−3.6%, +25.9%] | 93.2% |

<p align="center"><img src="docs/assets/results-analysis.jpg" alt="Results analysis: completion bars, credible-interval plot and results table" width="900"></p>

<details>
<summary><b>🛡️ Guardrail, ⏱️ secondary and 🔍 diagnostic metrics</b></summary>
<br>

| Metric | control | inline_help | ai_chat |
|---|---:|---:|---:|
| 🛡️ Validation errors per visitor (lower is better) | 0.51 | **0.31** (−38.9%, CI [−56.8%, −20.9%]) | 0.36 (−29.3%, CI [−49.2%, −9.3%]) |
| ⏱️ Time to complete, Flagsmith mean per enrolled visitor | baseline | +18.9% (CI [+1.5%, +36.3%]) | +24.0% (CI [+5.5%, +42.4%]) |
| ⏱️ Time to complete, mean per finisher (Flagsmith sum ÷ completions) | 93 s | 98 s (+5%) | 104 s (+11%) |
| 🔍 Help used (events) | 0 | 156 | 92 |

The guardrail held: both help variants cut errors. Inline help was opened **1.7×** as often as the chat.

</details>

<details>
<summary><b>📈 Enrolment and conversions over time</b></summary>
<br>

Traffic arrived in waves: smoke + wave 1 at 21:00 UTC, one real visitor at 22:00, waves 2 and 3 at 02:00.

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#94a3b8, #10b981, #d946ef"}}}}%%
xychart-beta
    title "Cumulative conversions: grey control · green inline_help · pink ai_chat"
    x-axis ["21:00", "22:00", "23:00", "00:00", "01:00", "02:00"]
    y-axis "Completed onboarding" 0 --> 160
    line [54, 54, 54, 54, 54, 134]
    line [48, 48, 48, 48, 48, 157]
    line [54, 54, 54, 54, 54, 149]
```

```mermaid
%%{init: {"themeVariables": {"pie1": "#10b981", "pie2": "#94a3b8", "pie3": "#d946ef"}}}%%
pie showData
    title Enrolled visitors by variant (target 34 / 33 / 33)
    "inline_help" : 215
    "control" : 208
    "ai_chat" : 208
```

</details>

<details>
<summary><b>🧭 Where people dropped off, per field (simulator log)</b></summary>
<br>

Abandonments per field, summed over `web/sim-output/{smoke,w1,w2,w3}.json`. These are the simulator's own counts, not Flagsmith output.

| Field | ⬜ control | 🟩 inline_help | 🟪 ai_chat |
|---|---:|---:|---:|
| Work email | 2 | 1 | 1 |
| Legal business name | 5 | 7 | 5 |
| Business structure | 9 | 9 | 11 |
| **Registration number** | **16** 🔥 | 9 | 10 |
| **Statement descriptor** | **21** 🔥 | 9 | 8 |
| Monthly volume | 5 | 8 | 9 |
| Payout schedule | 5 | 6 | 4 |

</details>

<details>
<summary><b>🖼️ Original Flagsmith screenshots</b></summary>
<br>

| Setup & winner banner | Results scorecards & analysis |
|---|---|
| <img src="docs/screenshots/3-setup.png" alt="Experiment setup"> | <img src="docs/screenshots/1-results.png" alt="Results"> |
| **Results table** | **Exposures over time** |
| <img src="docs/screenshots/1b-results-table.png" alt="Results table"> | <img src="docs/screenshots/2-exposures.png" alt="Exposures"> |

</details>

### 🚀 Decision: ship `inline_help`

It passes both parts of the rule: **96% chance to beat control** on completion, and **fewer** validation errors. It rolls out to everyone through the same flag, with no redeploy. The cost is a few seconds: about **5% longer per person who finishes**.

> [!WARNING]
> **Read this honestly.** 630 of 631 visitors were simulated. Flagsmith assigned their variants and received real events, but their behaviour comes from the documented model in [`web/scripts/behavior-model.ts`](web/scripts/behavior-model.ts). The win is just over the bar, and results were checked while traffic arrived. Next step: rerun on real traffic.

---

## 🚩 How Flagsmith is used

| Feature | Where | What it does |
|---|---|---|
| Multivariate flag | `onboarding_assist` | Picks one of three onboarding experiences per visitor |
| Experimentation | experiment 3102 | Hypothesis, 34/33/33 split, Bayesian results, winner rolled out with the same flag |
| Metrics | 4 metrics | Built from app events: completion, errors, duration, help used |
| JS/React SDK | [`providers.tsx`](web/src/app/providers.tsx), [`OnboardingForm.tsx`](web/src/components/OnboardingForm.tsx), [`track.ts`](web/src/lib/track.ts) | `FlagsmithProvider` with an anonymous identity, `useExperiment`, `trackEvent`, `flushEvents` |
| Node SDK | [`simulate.ts`](web/scripts/simulate.ts) | `getExperimentFlag`, `trackEvent`, `close` for simulated visitors |
| CLI + REST API | [`docs/PROGRESS.md §4`](docs/PROGRESS.md) | Created the flag, variations, metrics and experiment, started it and read results |
| Managed warehouse | Flagsmith Cloud | Event ingestion and analysis, no infrastructure |

<details>
<summary><b>💻 Show me the code</b></summary>
<br>

**Exposure: pick the variant on render** ([`OnboardingForm.tsx`](web/src/components/OnboardingForm.tsx))

```tsx
const flag = useExperiment(FLAG_KEY);            // records the exposure
const variant: Variant = flag ? toVariant(flag) : "control";
```

**Conversion: track what happened** ([`track.ts`](web/src/lib/track.ts))

```ts
flagsmith.trackEvent(EVENTS.completed);
flagsmith.trackEvent(EVENTS.duration, { value: durationSeconds });
await flagsmith.flushEvents();                   // nothing lost on navigation
```

**Simulated traffic: same APIs as real visitors** ([`simulate.ts`](web/scripts/simulate.ts))

```ts
const flag = await flagsmith.getExperimentFlag(FLAG_KEY, id);  // Flagsmith assigns
const variant = toVariant(flag);
if (session.completed) flagsmith.trackEvent(EVENTS.completed, { identifier: id });
await flagsmith.close();                                      // flush before exit
```

</details>

---

<a id="run"></a>

## 🚀 Run it yourself

<details>
<summary><b>1️⃣ Create the Flagsmith objects (CLI)</b></summary>
<br>

**Prerequisites:** Node.js 20+, a Flagsmith Cloud account, and the [Flagsmith CLI](https://docs.flagsmith.com/integrating-with-flagsmith/CLI) (`npm install -g @flagsmith/cli`).

```bash
flagsmith login
flagsmith feature create onboarding_assist --value control --enabled -p <project> -e <env-key>
flagsmith feature variant add onboarding_assist --value inline_help --key inline_help --weight 0 -p <project> -e <env-key>
flagsmith feature variant add onboarding_assist --value ai_chat --key ai_chat --weight 0 -p <project> -e <env-key>
```

Then, in the dashboard or with `flagsmith api`:
- Enable the managed warehouse (*Environment Settings → Warehouse*).
- Create the 4 metrics from [the experiment table](#experiment) (`POST api/v1/environments/<env-key>/experiment-metrics/`).
- Create the experiment (100% rollout, inline_help 33 / ai_chat 33, control gets 34) and start it (`POST .../experiments/<id>/start/`).

The exact request bodies are in [docs/PROGRESS.md §4](docs/PROGRESS.md).

</details>

<details>
<summary><b>2️⃣ Run the app</b></summary>
<br>

```bash
git clone https://github.com/varad394/ask-or-abandon.git
cd ask-or-abandon/web
npm install
cp .env.example .env.local   # fill in the keys
npm run dev                  # http://localhost:3000 → landing · /try?debug=1 → the form with your variant
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY` | Flagsmith client-side environment key |
| `FLAGSMITH_SERVER_KEY` | Flagsmith server-side key (simulator only; never exposed to the browser) |
| `ANTHROPIC_API_KEY` | Claude API key for the assistant (optional) |
| `ANTHROPIC_MODEL` | Defaults to `claude-opus-5-5` |
| `AI_MODE` | `live` or `mock` (mock streams canned answers, no key needed) |

> [!NOTE]
> Deploying on Vercel? Set **Root Directory** to `web` and **Framework Preset** to **Next.js**. With the preset on "Other", the build succeeds but every page returns 404.

</details>

<details>
<summary><b>3️⃣ Send simulated traffic</b></summary>
<br>

```bash
npm run sim -- --users 30 --wave smoke --seed 7     # smoke test
npm run sim -- --users 200 --wave w1 --seed 1       # one wave; use a new wave name each run
npm run sim -- --users 3000 --wave check --dry      # local only, no Flagsmith calls
```

Each run prints a per-variant table and writes `web/sim-output/<wave>.json`, including a per-field funnel.

</details>

<details>
<summary><b>🗂️ Project map</b></summary>
<br>

| Path | What's there |
|---|---|
| [`web/src/app/(site)/page.tsx`](web/src/app/(site)/page.tsx) | Landing page: pitch, animated diagrams, results, resources. Loads no Flagsmith code |
| [`web/src/app/(experiment)/`](web/src/app/(experiment)) | `/try` (the form) and `/done`, the only routes wrapped in the Flagsmith provider |
| [`web/src/lib/experiment.ts`](web/src/lib/experiment.ts) | Flag key, variant keys, event names (single source of truth) |
| [`web/src/lib/fields.ts`](web/src/lib/fields.ts) | The 7 fields, their help content and difficulty |
| [`web/src/app/api/assist/route.ts`](web/src/app/api/assist/route.ts) | Claude-backed assistant route, rate-limited, PII-free |
| [`web/scripts/`](web/scripts) | Traffic simulator and behaviour model |
| [`docs/`](docs) | Spec, build plan, progress log, submission text, screenshots |

</details>

---

<a id="faq"></a>

## ❓ FAQ

<details>
<summary><b>Why simulate traffic at all?</b></summary>
<br>

A hackathon doesn't come with thousands of merchants. The simulator still exercises the **real** experiment: Flagsmith assigns each simulated visitor's variant and receives real exposure and conversion events. Only *behaviour* is modelled (personas, field difficulty, how often help is noticed and resolves confusion). That proves the pipeline end to end, and the live site keeps collecting real visitors.

</details>

<details>
<summary><b>If both intervals include zero, how can there be a winner?</b></summary>
<br>

Flagsmith's analysis is Bayesian. It reports the **probability** that a variant beats control, not a yes/no significance test. Inline help has a 96% probability, above our pre-registered 95% bar; chat has 93%, below it. The intervals show how big the lift might be, and they're still wide at this sample size.

</details>

<details>
<summary><b>Flagsmith says inline help is 18.9% slower. Is it?</b></summary>
<br>

Not really. Flagsmith's *Mean* for `onboarding_duration_seconds` averages over **every enrolled visitor**, and visitors who never finish count as zero. A variant with more finishers therefore looks slower. Dividing the same Flagsmith sums by completions gives the time per finisher: **93 s → 98 s**, about 5% more.

</details>

<details>
<summary><b>Does the AI see my personal data?</b></summary>
<br>

No. `/api/assist` never receives the work email or registration number, and it's rate-limited per IP. Form values are never stored. Acme Pay is fictional, so please use made-up values.

</details>

<details>
<summary><b>Can I reuse this for my own form?</b></summary>
<br>

Yes, that's the point. Swap the fields and help text in `web/src/lib/fields.ts`, point it at your Flagsmith project, and you get the same flag, events, simulator and decision rule.

</details>

---

<div align="center">

**📚 Docs:** [Product & experiment spec](docs/01-PRODUCT-SPEC.md) · [Build plan](docs/02-BUILD-PLAN.md) · [Progress log](docs/PROGRESS.md) · [Submission text](docs/SUBMISSION-FINAL.md)

Built for the **WeMakeDevs × Flagsmith** hackathon · Acme Pay is fictional · [Apache 2.0](LICENSE)

⭐ **If this helped you think about AI in onboarding, star the repo and [take the experiment](https://ask-or-abandon.vercel.app/try).**

</div>
