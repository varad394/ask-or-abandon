# Ask or Abandon

**Does AI help on confusing form fields get more people to finish onboarding? If it does, which kind of help works better: inline ⓘ help or a chat assistant?**

A [Flagsmith Experimentation](https://docs.flagsmith.com/experimentation) A/B test, built for the WeMakeDevs × Flagsmith hackathon (Track 1: Test Something Real).

> **Result:** with 631 visitors enrolled, **inline ⓘ help** raised onboarding completion from 64.4% to 73.0% (+13.3% lift, 96.2% chance to beat control) and cut validation errors by 39%. It meets the decision rule. The AI chat also helped (+11.2%, 93.2%) but stayed under the 95% bar. Details are in [Results](#results).
>
> **Live site:** https://ask-or-abandon.vercel.app · **Take the experiment:** https://ask-or-abandon.vercel.app/try (add `?debug=1` to see your variant) · **Demo video:** https://youtu.be/Xmyn9IoVmWk

---

## What it is

A 7-field merchant-account onboarding form for a fictional payments company, *Acme Pay*. It includes fields that confuse people, such as **statement descriptor**, **business registration number** and **business structure**. One Flagsmith multivariate flag splits visitors three ways:

| Variant | What the visitor sees |
|---|---|
| `control` | The plain form |
| `inline_help` | An ⓘ button on every field with a plain-language explanation, an example, the common mistake, and **✨ Explain for my business** (AI) |
| `ai_chat` | A floating **Setup Assistant** (Claude) that knows which field you're on and answers questions about it |

Both help variants use the same help content, so the experiment compares **how help is delivered**, not how good the content is.

## The experiment

- **Hypothesis:** contextual help on jargon-heavy fields increases onboarding completion compared with the plain form, and inline help beats chat because it's visible at the moment of confusion.
- **Flag:** `onboarding_assist` (multivariate). Control is `control`; the variations are `inline_help` and `ai_chat`.
- **Split:** 100% rollout, 34 / 33 / 33, bucketed by Flagsmith on the visitor's identity.
- **Metrics:**

| Metric | Event | Aggregation | Role |
|---|---|---|---|
| Onboarding completion | `onboarding_completed` | Occurrence ↑ | **Primary** |
| Validation errors | `validation_error` | Count ↓ | Guardrail |
| Time to complete | `onboarding_duration_seconds` | Mean ↓ | Secondary |
| Help used | `help_used` | Count | Diagnostic |

- **Decision rule:** ship a variant if it has a ≥ 95% chance to beat control on completion **and** validation errors don't increase. Otherwise the result is inconclusive and the experiment keeps running.
- **Traffic:** simulated visitors through the Flagsmith Node SDK (Flagsmith assigns the variant and receives real events; visitor behaviour comes from a documented model), plus real visitors from the shared link. Details are in [docs/01-PRODUCT-SPEC.md §9](docs/01-PRODUCT-SPEC.md).

## How Flagsmith is used

- **Multivariate flag:** decides which of the three onboarding experiences a visitor gets
- **Experimentation:** hypothesis, rollout and split, Bayesian results, and rolling out the winner with the same flag
- **Metrics:** four metrics built from app events
- **JS/React SDK** (`@flagsmith/flagsmith`): `FlagsmithProvider` with an anonymous identity and `enableEvents`, `useExperiment` (exposure), `trackEvent` (conversions), `flushEvents`
- **Node SDK** (`@flagsmith/nodejs`): the traffic simulator uses `getExperimentFlag`, `trackEvent` and `close`
- **Managed warehouse:** event ingestion and analysis

## Setup

**Prerequisites:** Node.js 20+, a Flagsmith Cloud account, and the [Flagsmith CLI](https://docs.flagsmith.com/integrating-with-flagsmith/CLI) (`npm install -g @flagsmith/cli`). An Anthropic API key is optional; without it the assistant runs in mock mode.

### 1. Flagsmith (with the CLI)
```bash
flagsmith login
# pick your project (-p) and environment client key (-e)
flagsmith feature create onboarding_assist --value control --enabled -p <project> -e <env-key>
flagsmith feature variant add onboarding_assist --value inline_help --key inline_help --weight 0 -p <project> -e <env-key>
flagsmith feature variant add onboarding_assist --value ai_chat --key ai_chat --weight 0 -p <project> -e <env-key>
```
Then, in the dashboard or with `flagsmith api`:
- Enable the managed warehouse (*Environment Settings → Warehouse*).
- Create the 4 metrics in the table above (`POST api/v1/environments/<env-key>/experiment-metrics/`).
- Create the experiment (100% rollout, inline_help 33 / ai_chat 33, so control gets 34) and start it (`POST .../experiments/<id>/start/`).

The exact request bodies used for this project are in [docs/PROGRESS.md §4](docs/PROGRESS.md).

### 2. App
```bash
git clone https://github.com/varad394/ask-or-abandon.git
cd ask-or-abandon/web
npm install
cp .env.example .env.local   # fill in the keys
npm run dev                  # http://localhost:3000 landing page · /try?debug=1 the form with identity and variant
```

### 3. Simulated traffic
```bash
npm run sim -- --users 30 --wave smoke --seed 7     # smoke test
npm run sim -- --users 200 --wave w1 --seed 1       # one wave; use a new wave name each run
npm run sim -- --users 3000 --wave check --dry      # local only, no Flagsmith calls
```
Each run prints a per-variant table and writes `web/sim-output/<wave>.json`, which includes a per-field funnel.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY` | Flagsmith client-side environment key |
| `FLAGSMITH_SERVER_KEY` | Flagsmith server-side key (simulator only; never exposed to the browser) |
| `ANTHROPIC_API_KEY` | Claude API key for the assistant (optional) |
| `ANTHROPIC_MODEL` | Defaults to `claude-opus-5-5` |
| `AI_MODE` | `live` or `mock` |

## Where Flagsmith is used in the code

| File | What it does |
|---|---|
| [web/src/app/(site)/page.tsx](web/src/app/(site)/page.tsx) | Landing page (`/`): pitch, workflow and architecture diagrams, results, resources. Loads no Flagsmith code |
| [web/src/app/(experiment)/layout.tsx](web/src/app/(experiment)/layout.tsx) | Wraps only `/try` and `/done` in the Flagsmith provider, so only the form creates identities and exposures |
| [web/src/lib/experiment.ts](web/src/lib/experiment.ts) | Flag key, variant keys, event names (single source) |
| [web/src/app/providers.tsx](web/src/app/providers.tsx) | `FlagsmithProvider` with an anonymous identity and `enableEvents: true` |
| [web/src/components/OnboardingForm.tsx](web/src/components/OnboardingForm.tsx) | `useExperiment('onboarding_assist')` records the exposure and picks the variant |
| [web/src/lib/track.ts](web/src/lib/track.ts) | `trackEvent` for errors, help, completion and duration; `flushEvents` before leaving |
| [web/scripts/simulate.ts](web/scripts/simulate.ts) | Node SDK: `getExperimentFlag` per simulated identity, `trackEvent`, `close` |
| [web/scripts/behavior-model.ts](web/scripts/behavior-model.ts) | The assumptions behind simulated behaviour |

## Results

Source: Flagsmith Experimentation results for experiment 3102, refreshed 2026-11-30 02:54 UTC. **631 identities enrolled**: 630 simulated (smoke 30, w1/w2/w3 200 each) and 1 real visitor.

### Primary: onboarding completion (`onboarding_completed`, occurrence)

| Variant | Enrolled | Completed | Completion | Lift vs control | 95% credible interval | Chance to beat control |
|---|---|---|---|---|---|---|
| control | 208 | 134 | 64.4% | — | — | — |
| **inline_help** | 215 | 157 | **73.0%** | **+13.3%** | [−1.4%, +28.1%] | **96.2%** |
| ai_chat | 208 | 149 | 71.6% | +11.2% | [−3.6%, +25.9%] | 93.2% |

### Guardrail and secondary metrics

| Metric | control | inline_help | ai_chat |
|---|---|---|---|
| Validation errors per visitor (lower is better) | 0.51 | 0.31 (−38.9%, CI [−56.8%, −20.9%]) | 0.36 (−29.3%, CI [−49.2%, −9.3%]) |
| Time to complete, Flagsmith mean per enrolled visitor (lower is better) | baseline | +18.9% (CI [+1.5%, +36.3%]) | +24.0% (CI [+5.5%, +42.4%]) |
| Time to complete, mean per finisher (derived: Flagsmith sum ÷ completions) | 93 s | 98 s (+5%) | 104 s (+11%) |
| Help used (events) | 0 | 156 | 92 |

### Decision

**inline_help ships.** It has a 96.2% chance to beat control on completion (the bar is 95%), and validation errors went down, not up. ai_chat improved both metrics too but did not reach 95%. The cost is a little more time: about 5% longer per person who finishes (98 s vs 93 s). Flagsmith's time metric shows +18.9%, but it averages over every enrolled visitor with non-finishers counted as zero, so an arm with more finishers looks slower. We accept a few extra seconds for +13% completion and 39% fewer errors.

This matches the hypothesis: help that is visible next to the confusing field beats help you have to ask for.

### Where people dropped off (simulator log)

Abandonments per field, summed over `web/sim-output/{smoke,w1,w2,w3}.json`. These are the simulator's own counts, not Flagsmith output.

| Field | control | inline_help | ai_chat |
|---|---|---|---|
| Work email | 2 | 1 | 1 |
| Legal business name | 5 | 7 | 5 |
| Business structure | 9 | 9 | 11 |
| Registration number | 16 | 9 | 10 |
| **Statement descriptor** | **21** | 9 | 8 |
| Monthly volume | 5 | 8 | 9 |
| Payout schedule | 5 | 6 | 4 |

Most of the control arm's losses were at the two hardest jargon fields. Both kinds of help roughly halved them.

### Honest caveats

- **Simulated behaviour.** Flagsmith assigned every variant and received real exposure and conversion events, but visitor behaviour comes from the model in [web/scripts/behavior-model.ts](web/scripts/behavior-model.ts). The result shows the experiment pipeline works end to end and reflects the model's assumptions; it is not evidence about real merchants.
- **Close to the threshold.** 96.2% is just over the 95% bar, and results were checked while traffic was still arriving. A rerun with real traffic is the next step.

## Docs

- [Product and experiment spec](docs/01-PRODUCT-SPEC.md)
- [Build plan](docs/02-BUILD-PLAN.md)
- [Progress and handoff](docs/PROGRESS.md)
- [Submission draft](docs/03-SUBMISSION-DRAFT.md)
- [Final submission text](docs/SUBMISSION-FINAL.md)

## Privacy note

Acme Pay is fictional. Use made-up values. Form values are never stored or sent anywhere except the non-sensitive context sent to the AI assistant. Email and registration number are never sent.
