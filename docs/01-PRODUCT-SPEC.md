# Ask or Abandon: Product and Experiment Spec

> Does AI help on confusing form fields get more people to finish onboarding? If it does, does it work better as inline ⓘ help or as a chat assistant?

This document is the source of truth for **what** we build and **what** we measure. The step-by-step build order is in [02-BUILD-PLAN.md](02-BUILD-PLAN.md).

---

## 1. Pitch

**Ask or Abandon** is a merchant-account onboarding form for a fictional payments company, *Acme Pay*. We use it to run one Flagsmith experiment well. Visitors are split three ways by a single multivariate flag:

| Variant | What the visitor sees |
|---|---|
| `control` | The plain form: labels, placeholders and validation messages only |
| `inline_help` | The same form with an **ⓘ** button beside every field. It opens a short explanation, an example and a "common mistake" note, plus **✨ Explain for my business**, which asks the AI to tailor the explanation |
| `ai_chat` | The same form with a **floating Setup Assistant** chat. It knows which field you're on and answers questions about it |

The primary metric is **onboarding completion** (`onboarding_completed`). It fires one or two minutes into a visit, which matches the hackathon's "pick a metric that fires early" tip.

## 2. The problem

- Onboarding forms (KYC/KYB, merchant setup, B2B signups) are full of jargon: *statement descriptor*, *registration number*, *business structure*, *payout schedule*. People stall, guess wrong, hit validation errors and leave.
- Teams now add "an AI assistant" to these flows by default without measuring it. Chat widgets are often ignored because users must notice them, open them and type a question. Inline help sits right where the confusion happens but is less flexible.
- Whether to add help, and in which form, can only be settled with an experiment. This project is that experiment, packaged so another team can reuse it: a field registry, two help surfaces behind one flag, Flagsmith instrumentation and a traffic simulator.

**Who would use it:** product and growth engineers who are deciding whether to ship AI help in a form. They fork it, swap in their own fields and help text, and run the same experiment on their own traffic.

## 3. How the original idea was refined

| Original idea | Refined | Why |
|---|---|---|
| Two screens: AI vs no AI | **One multivariate flag, three variations** (`control`, `inline_help`, `ai_chat`) | Still one experiment, but it answers the sharper question of *how* help should be delivered. Both help variants use the same help content and AI backend. Only the surface differs. |
| "Track whether the user clicks ⓘ and then answers" | `help_used` is a **diagnostic** metric. **Completion** is the primary metric. | The ⓘ button only exists in one arm, so it can't be compared against control. The primary metric must exist in every arm. |
| Compare per field | Every `validation_error` and `help_used` event carries the field name. The simulator writes a per-field funnel (confused → helped → error → abandoned) for each variant. | Flagsmith metrics match on event name, so the per-field breakdown comes from the simulator log. See §9. |
| Generic form | **7 fields of mixed difficulty** for a fictional payments company | Real jargon makes help matter. Easy fields act as a baseline. |
| AI everywhere | AI only where it adds something: a tailored explanation (inline) and free-form Q&A (chat). Static help content renders instantly. | Speed, cost and reliability. The app also runs in **mock mode** with no API key. |
| Traffic | **Simulated traffic** through the Flagsmith Node SDK, using a documented behaviour model, plus **real visitors** from a shared link | Simulated traffic is explicitly allowed. We say plainly what it assumes. |

## 4. The experiment

### 4.1 Hypothesis (paste into Flagsmith's "Hypothesis" field)

> Showing contextual help on jargon-heavy onboarding fields will increase onboarding completion compared with the plain form. Inline ⓘ help will beat a floating AI chat, because it is visible at the moment of confusion and needs no typing.

### 4.2 Flag and variations

| Item | Value |
|---|---|
| Flag key | `onboarding_assist` (multivariate, string, enabled) |
| Control value | `control` (the flag's own value) |
| Variation 1 | value `inline_help`, **key/label `inline_help`** |
| Variation 2 | value `ai_chat`, **key/label `ai_chat`** |
| Rollout | **100%** of identities enter the experiment |
| Split | `inline_help` 33%, `ai_chat` 33%, `control` gets the remaining 34% |
| Bucketing | Deterministic on the identity key (Flagsmith). The same visitor always sees the same variant. |

Every variation **must have a key/label**. Flagsmith does not count exposures for unlabelled variations.

### 4.3 Identity

- Real visitors get an anonymous ID, `v-<uuid>`, stored in `localStorage` and passed to Flagsmith as the identity.
- Simulated visitors use `sim-<wave>-<nnnn>`.
- Flags and events use the same identifier. Flagsmith joins exposures and conversions per identity.

### 4.4 Metrics (create these in Flagsmith)

Event names are **case-sensitive** and must match the code exactly. The single source in code is `web/src/lib/experiment.ts`.

| Metric name | Event name | Aggregation | Direction | Role |
|---|---|---|---|---|
| Onboarding completion | `onboarding_completed` | Occurrence | Higher is better | **Primary** |
| Validation errors | `validation_error` | Count | Lower is better | Guardrail |
| Time to complete (s) | `onboarding_duration_seconds` | Mean (numeric `value`) | Lower is better | Secondary |
| Help used | `help_used` | Count | Informational | Diagnostic (zero in control by design) |

If the experiment wizard only accepts one metric, attach **Onboarding completion** and keep the others as metrics anyway. They still collect data, and the experiments API accepts a `metrics` array.

### 4.5 When exposure is recorded

- The **web app** calls `useExperiment('onboarding_assist')` on the onboarding page. It records the exposure when the form renders with its variant. A skeleton is shown until flags load, so no visitor sees the control form flash before their variant appears.
- The **simulator** calls `flagsmith.getExperimentFlag('onboarding_assist', id)` before sending any event for that identity.
- Flagsmith only counts conversions sent **after** an identity's first exposure.

### 4.6 Decision rule (set before looking at results)

1. A variant **wins** if its chance to beat control on *Onboarding completion* is **≥ 95%** and *Validation errors* is not worse than control.
2. If both variants win, ship the one with the higher completion rate, and use *Time to complete* to break a tie.
3. If neither reaches 95%, the result is **inconclusive**: keep the experiment running and ship nothing.
4. When a winner is clear, use **End Experiment → serve the winning variation** to roll it out with the same flag.

### 4.7 Sample size

Flagsmith shows "Collecting data" until each arm has **≥ 50 identities** and, for occurrence metrics, **≥ 5 conversions**. The sample-ratio-mismatch check runs from 100 identities. The plan is about **600 simulated visitors (~200 per arm) in 3 waves**, plus whatever real traffic arrives.

### 4.8 Threats to validity (all stated in the README)

- **Simulated behaviour encodes our assumptions.** The simulated outcome mostly reflects the behaviour model in §9. The simulation proves the pipeline (real Flagsmith bucketing, real exposures, real events, real Bayesian analysis) and shows how to read the results. It is **not** evidence about real humans.
- Simulated and real traffic land in the same experiment. We report how many of each there were.
- Events are delivered at least once, so duplicates can slightly inflate Count and Mean.
- Identities served more than one variation are quarantined by Flagsmith. This should not happen because IDs are stable.
- Novelty: with a few days of data, real users can't show long-term effects.

## 5. Variants: UX detail

### 5.1 Shared across all arms (identical, so only the help surface differs)

- Page header "Set up your Acme Pay merchant account", a progress label "*n* of 7 complete", the 7 fields in a single column, and a **Create account** button.
- The same labels, placeholders, validation rules and error messages. Validation runs on blur (for non-empty values) and on submit.
- A demo banner: **"Demo only. Acme Pay is fictional. Use made-up values; nothing you type is stored."** Form values never leave the browser, except the non-sensitive context sent to the AI in the help arms (§7.3).
- The success page `/done`: "You're all set 🎉" and a **Start over as a new visitor** link.
- With `?debug=1`, a small badge shows the identity, the variant and whether an exposure was recorded. It is used in the demo video and is hidden by default.

### 5.2 `control`
Nothing extra.

### 5.3 `inline_help`
- Each label has an **ⓘ** button (`aria-label="What is <label>?"`, `aria-expanded`). Clicking it opens an anchored popover. Esc or an outside click closes it.
- The popover shows a **plain-language explanation** (1–2 sentences), an **example** that passes validation, and the **common mistake** for the field. All of it comes from the field registry and renders instantly.
- **✨ Explain for my business**: streams a 2–3 sentence explanation from `/api/assist` (mode `explain`), tailored to the business structure already selected.
- `help_used` fires **once per field per session**, the first time help is opened for that field.

### 5.4 `ai_chat`
- A floating button in the bottom-right corner: **💬 Questions? Ask the Setup Assistant**. It never opens on its own, because auto-opening would be a different treatment.
- The panel shows a chip with the current field ("Helping with: Statement descriptor"), which updates as focus moves. Below it are **3 suggested questions** for that field from the registry, a text input (max 300 characters) and streamed answers.
- `/api/assist` (mode `chat`) receives the conversation (at most the last 6 turns), the active field id and the non-sensitive context.
- `help_used` fires **once per field per session**, when the first message is sent while that field is active.
- Stretch goal: an **Use this value** button on suggestions that fills the field.

## 6. Field registry

All 7 fields are required. The simulator uses `difficulty` (0–1) only. Values marked *(demo format)* are fictional rules. The registry is `web/src/lib/fields.ts` and the app, the AI prompt and the simulator all use it.

| # | id | Label | Type | Validation | Difficulty | Help (short) | Example | Common mistake |
|---|---|---|---|---|---|---|---|---|
| 1 | `work_email` | Work email | email | valid email | 0.05 | We send account and payout notices here. Use an inbox your team checks. | `finance@bluefin.example` | A personal inbox you might lose access to |
| 2 | `legal_name` | Legal business name | text | 2–100 chars, contains a letter | 0.25 | The exact name on your registration documents, not your brand or shop name. | `Bluefin Studio LLC` (brand: "Bluefin") | Entering the brand name |
| 3 | `business_structure` | Business structure | select: Sole proprietor, Partnership, LLP, Private limited company, Non-profit | required | 0.35 | How your business is legally set up. It decides which documents we ask for later. | Freelancer with no company → *Sole proprietor* | Picking "Private limited" because it sounds more official |
| 4 | `registration_number` | Business registration number | text | `^[A-Z]{2}-\d{6}$` *(demo format)*, uppercased on blur | 0.55 | The ID your business got when it was registered. Sole proprietors: use your trade licence number. Demo format: two letters, a dash, six digits. | `AB-123456` | A personal ID number, or a missing dash |
| 5 | `statement_descriptor` | Statement descriptor | text | 5–22 chars, letters/digits/spaces only, at least one letter | 0.70 | The short name customers see on their card statement. If they don't recognise it, they dispute the charge. | `BLUEFIN STUDIO` | Too long, symbols like `*` or `&`, or a legal name customers don't know |
| 6 | `monthly_volume` | Expected monthly card volume (USD) | number | 1–10,000,000 | 0.40 | Your best guess of total card payments per month for the next 3 months. It sets your starting limits and can be changed later. | `5000` | Entering yearly revenue or a number of transactions |
| 7 | `payout_schedule` | Payout schedule | select: Daily (2-day rolling), Weekly, Monthly | required | 0.30 | How often your balance is sent to your bank. Daily means money sooner; monthly means fewer, larger deposits. | Small shop → *Daily* | Thinking "daily" means same-day |

Each field also has `quickQuestions` (3 chat chips). For example, `statement_descriptor`: "What will my customers actually see?", "Can I use my brand name?", "Why was mine rejected?"

## 7. AI features

### 7.1 Backend
- `POST /api/assist` is a Next.js route handler on the Node runtime. It uses the Anthropic TypeScript SDK (`@anthropic-ai/sdk`).
- Model: `claude-opus-5-5` (the current default), overridable with `ANTHROPIC_MODEL`. Effort is `low` (short chat answers). Responses stream. **Server-side refusal fallbacks** are enabled (`fallbacks: "default"`).
- Modes:
  - `explain` takes a field id and the non-sensitive context, and returns 2–3 sentences plus one example.
  - `chat` takes a field id, the context and the messages, and returns ≤ 80 words.
- The response is a plain-text stream that the client reads with `fetch` and a `ReadableStream` reader.

### 7.2 System prompt (summary)
- Role: the setup assistant inside a **fictional demo** onboarding form.
- Scope: only help with filling in this form. Politely decline anything else.
- Style: plain language, ≤ 80 words, one concrete example when useful. Examples must pass the field's validation rules.
- The field registry is included as reference: labels, rules, help text, examples and mistakes.
- Safety: never ask for or repeat email addresses or registration numbers, and remind users to use made-up values.

### 7.3 What is sent to the AI (privacy)
- Always: the active field id and `business_structure`, if one is selected.
- The current value of the active field, **only** for `legal_name`, `statement_descriptor` and `monthly_volume`, so the assistant can critique a draft.
- **Never:** `work_email` or `registration_number`.

### 7.4 Mock mode
- If `ANTHROPIC_API_KEY` is unset or `AI_MODE=mock`, `/api/assist` streams a canned answer built from the registry: the help text plus the example, sent word by word. The app is fully usable without a key, and bots cost nothing.

### 7.5 Abuse limits (the link is shared publicly)
- An in-memory rate limit of 20 requests per 10 minutes per IP. This is best-effort on serverless.
- Input capped at 300 characters, history capped at 6 turns, `max_tokens` capped.
- On error or a `refusal` stop reason, the route streams a friendly fallback that points to the field hint.
- Set a monthly spend limit in the Anthropic Console.

## 8. Instrumentation (event catalog)

The web app sends events with the Flagsmith JS SDK (`trackEvent`) and the simulator sends them with the Node SDK (`trackEvent` with an `identifier`). Both use the same names.

| Event | Fired when | `value` | Metadata (if the SDK supports it) |
|---|---|---|---|
| *(exposure)* | Automatically, by `useExperiment` / `getExperimentFlag` | none | none |
| `validation_error` | A field's error goes from hidden to shown (on blur or submit) | none | `{ field }` |
| `help_used` | First help interaction per field per session (ⓘ opened, or first chat message on that field) | none | `{ field, surface: 'inline' \| 'chat' }` |
| `onboarding_completed` | Successful submit | none | `{}` |
| `onboarding_duration_seconds` | Successful submit | seconds from first field focus to submit | `{}` |

On submit the app calls `await flagsmith.flushEvents()` before navigating to `/done`. It does the same on `pagehide`.

## 9. Simulated traffic

**What is real:** Flagsmith assigns the variant (`getExperimentFlag` with a real identity), records the exposure, receives the events and runs the Bayesian analysis.
**What is modelled:** how a visitor behaves once they have a variant.

### 9.1 Behaviour model (defaults, all in `web/scripts/behavior-model.ts`)
- **Personas:** novice 45% (expertise 0.2), intermediate 40% (0.5), expert 15% (0.85).
- **Bounce:** 5% of exposed visitors never interact.
- Fields are visited in order. For each field:
  - **Distraction:** a 1% chance of leaving.
  - **Chance of confusion:** `difficulty × (1 − expertise)`.
  - **If not confused:** the field is completed correctly.
  - **If confused,** the visitor's path depends on the variant:
    - `control`: there is no help. 12% abandon. Otherwise 50% enter an invalid value, which sends `validation_error`; after an error, 70% fix it and the rest abandon.
    - `inline_help`: 60% notice the ⓘ and open it (`help_used`). Of those, 80% are resolved and complete the field correctly. Everyone else follows the control path.
    - `ai_chat`: 35% open the chat and ask (`help_used`). Of those, 90% are resolved. Everyone else follows the control path.
- **Time:** 4–8 s per field plus `difficulty × 10` s. Confusion adds 15 s, an error-and-fix adds 20 s, inline help adds 8 s and chat adds 20 s. The total is sent as `onboarding_duration_seconds` for completers only.
- The model's built-in assumption: chat resolves confusion better when used, but fewer people use it (discoverability). That is exactly what the experiment is meant to test with real users.

### 9.2 Running it
- Waves: smoke (30) → wave 1 (200) → wave 2 (200) → wave 3 (200). Spreading the waves over the day gives a realistic exposure curve.
- A seeded RNG makes every run reproducible. The output `web/sim-output/<wave>.json` holds counts per variant and the **per-field funnel per variant** (reached, confused, helped, errors, abandoned here). It is committed as evidence.
- The README states the model and its parameters plainly.

### 9.3 Real traffic
- Share the live link (hackathon Discord, X, LinkedIn): *"1-minute favour: fill in a fake merchant signup (made-up values only) — I'm A/B testing AI help with Flagsmith."*
- The success page reports nothing; Flagsmith is the only place results live.

## 10. Architecture

```
Browser (Next.js client)                         Vercel (Next.js server)
┌───────────────────────────────┐                ┌──────────────────────────┐
│ FlagsmithProvider (identity)  │   /api/assist  │ route.ts → Anthropic SDK │
│ useExperiment → variant       │ ─────────────▶ │ (stream, mock fallback)  │
│ OnboardingForm                │ ◀── text ───── └──────────────────────────┘
│  ├─ InlineHelp (inline_help)  │
│  └─ ChatAssistant (ai_chat)   │                ┌──────────────────────────┐
│ trackEvent / flushEvents ─────┼──────────────▶ │ Flagsmith Cloud          │
└───────────────────────────────┘                │  flags · identities      │
                                                 │  event ingestion         │
web/scripts/simulate.ts (Node SDK) ────────────▶ │  managed warehouse       │
  getExperimentFlag + trackEvent                 │  Bayesian results        │
                                                 └──────────────────────────┘
```

- **Stack:** Next.js (App Router, TypeScript, Tailwind), `@flagsmith/flagsmith` ≥ 12.4.0 (JS and React), `@flagsmith/nodejs` ≥ 9.1.0 (simulator), `@anthropic-ai/sdk`, `tsx` (to run the simulator). No database and no auth.
- **Hosting:** Vercel, with the root directory set to `web`.
- **Environment variables:**

| Variable | Where | Secret? |
|---|---|---|
| `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY` | browser | no (client-side key) |
| `FLAGSMITH_SERVER_KEY` | simulator only (local) | **yes** |
| `ANTHROPIC_API_KEY` | Vercel server | **yes** |
| `ANTHROPIC_MODEL` | Vercel server | no (default `claude-opus-5-5`) |
| `AI_MODE` | Vercel server | no (`live` / `mock`) |

### 10.1 Repository layout
```
/README.md                 setup, experiment, results, how Flagsmith is used
/CLAUDE.md                 short rules for coding agents
/docs/01-PRODUCT-SPEC.md   this file
/docs/02-BUILD-PLAN.md     agent-executable plan
/docs/03-SUBMISSION-DRAFT.md
/docs/screenshots/         Flagsmith results screenshots
/web/                      Next.js app
  src/app/layout.tsx, page.tsx (onboarding), done/page.tsx, experiment/page.tsx, api/assist/route.ts, providers.tsx
  src/components/OnboardingForm.tsx, FieldRow.tsx, InlineHelp.tsx, ChatAssistant.tsx, DebugBadge.tsx, DemoBanner.tsx
  src/lib/experiment.ts (flag and event names), fields.ts (registry), visitor.ts, track.ts, validate.ts, assistPrompt.ts
  scripts/simulate.ts, scripts/behavior-model.ts
  sim-output/*.json
```

## 11. Pages

| Route | Purpose |
|---|---|
| `/` | The onboarding form. It is the experiment surface, and visitors land on it directly to keep the funnel short. |
| `/done` | Success page and the "Start over as a new visitor" link |
| `/experiment` | A static explainer for judges: hypothesis, variants (screenshots), metrics, decision rule, how traffic was generated, and links to the repo and Flagsmith screenshots |
| `?debug=1` | Shows the identity and variant badge on any page |

## 12. Non-goals
No accounts or auth, no database, no real KYC, no storing form values, no second experiment, no multi-step wizard.

## 13. Stretch goals (only if the core is done, in this order)
1. **Browser bots (Playwright):** 100–200 sessions through the real UI in AI mock mode, so events come from the app's own instrumentation.
2. **Live results on `/experiment`:** a server route reads the experiment results through the Flagsmith API with an admin key (server-side only).
3. **"Use this value"** in chat.
4. **LLM personas:** Claude plays a simulated user who reads the real labels and help text and decides what to do, replacing the fixed probabilities.

## 14. How this maps to the judging criteria

| Criterion | How we meet it |
|---|---|
| Use of Flagsmith | One multivariate flag drives three real UI variants. The experiment has a stated hypothesis, rollout and split, four metrics from real SDK events, the Bayesian results are used for the decision, and the winner is rolled out with the same flag. |
| Impact | A real, common decision ("should we add AI help to our form, and what kind?"), packaged as a reusable template |
| Creativity | It tests *how* AI help is delivered, not just whether AI is present, and the help surfaces are compared fairly by sharing the same content |
| Demo video | Problem → three variants live → Flagsmith setup → results and decision → honest note on traffic, all under 3 minutes |
| Track 1 checklist | Clear hypothesis ✔ · versions behind a flag ✔ · a metric from real events ✔ · results you can explain ✔ |
