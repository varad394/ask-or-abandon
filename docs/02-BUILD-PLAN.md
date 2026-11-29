# Build Plan (for a coding agent)

Build **Ask or Abandon** as specified in [01-PRODUCT-SPEC.md](01-PRODUCT-SPEC.md). Names in the spec are binding: the flag key, variant keys, event names and field ids.

**Time budget:** about 7.5 hours of work before the deadline. The timeline below counts from **T0**, when building starts.

---

## 0. Rules for the agent

1. **Work through the phases in order.** Each phase ends with **acceptance checks**. Don't start the next phase until they pass.
2. **Check timing against the timeline (§1).** If a phase runs more than 15 minutes over, apply the **cut list (§10)**. Never add scope.
3. **Verify SDK names before you use them.** The Flagsmith Experimentation SDK methods are new (beta). After installing, open the type definitions and confirm the names and option keys marked ⚠ in this plan:
   ```powershell
   Get-ChildItem -Recurse web/node_modules/@flagsmith/flagsmith -Filter *.d.ts | Select-String -Pattern "useExperiment|trackEvent|flushEvents|getExperimentFlag|trackExposureEvent|enableEvents" | Select-Object -First 40
   Get-ChildItem -Recurse web/node_modules/@flagsmith/nodejs -Filter *.d.ts | Select-String -Pattern "getExperimentFlag|trackEvent|enableEvents|close|metadata" | Select-Object -First 40
   ```
   The reference is https://docs.flagsmith.com/experimentation/run-an-experiment.
4. **Secrets:** never commit `.env*` files and never put `FLAGSMITH_SERVER_KEY` or `ANTHROPIC_API_KEY` in a `NEXT_PUBLIC_` variable.
5. **Privacy:** never send `work_email` or `registration_number` values to `/api/assist`.
6. **Commit and push at the end of every phase** with a clear message, e.g. `phase 2: control form + instrumentation`.
7. **The human does** account signups, Flagsmith UI steps, the Vercel import, recording the video and submitting the form. When a step needs the human, say exactly what to click and keep building whatever isn't blocked.
8. The machine is **Windows**. Use PowerShell-compatible commands.

---

## 1. Timeline

| When | Human | Agent |
|---|---|---|
| T0:00–0:30 | **Phase 0**: install Node, create the GitHub repo, submit the form with placeholders, Flagsmith account, **warehouse and first test event**, keys | Waits for Node, then starts Phase 2 |
| T0:30–0:50 | **Phase 1**: create the flag, variations and metrics in Flagsmith | Phase 2 |
| T0:30–1:45 | Vercel import when asked | **Phase 2**: scaffold, control form, instrumentation, deploy |
| T1:45–2:30 | Start the experiment when asked | **Phase 3**: simulator, smoke test (30), **wave 1 (200)** |
| T2:30–3:15 | | **Phase 4**: `inline_help` variant |
| T3:15–4:30 | Add `ANTHROPIC_API_KEY` to Vercel | **Phase 5**: `/api/assist` and `ai_chat` variant |
| T4:30 | Share the live link | **Wave 2 (200)** |
| T4:30–5:30 | | **Phase 6**: `/experiment` page, README, polish |
| T5:30 | | **Wave 3 (200)** |
| T5:45–6:45 | Refresh results, take screenshots, **record the video** | **Phase 7**: final README numbers, per-field table |
| T6:45–7:30 | **Update the submission** with the video URL, screenshots and results text | Final commit and push |
| T7:30+ | Buffer. **No new features.** | |

---

## Phase 0: Human setup (≈30 min, start immediately)

0.1 **Install Node.js LTS.** Node is not installed on this machine.
```powershell
winget install OpenJS.NodeJS.LTS
# close and reopen the terminal and VS Code, then:
node -v   # expect v20+ or v22+
npm -v
```

0.2 **Create a public GitHub repo**, e.g. `ask-or-abandon`, on github.com (the `gh` CLI is not installed). Then push the docs:
```powershell
cd d:\FlagSmith
git init -b main
git add .
git commit -m "docs: product spec, build plan, README"
git remote add origin https://github.com/varad394/ask-or-abandon.git
git push -u origin main
```

0.3 **Submit the hackathon form now**, using [03-SUBMISSION-DRAFT.md](03-SUBMISSION-DRAFT.md) with a placeholder video. It can be edited until the deadline.

0.4 **Set up Flagsmith Cloud** at https://dub.sh/flagsmith, then sign up at app.flagsmith.com:
- Create an organisation and a project called **Ask or Abandon**. Use its default **Development** environment for everything.
- **Warehouse (do this first, because processing the first event can take a few hours):** *Environment Settings → Warehouse → Flagsmith → Enable → confirm*, then click **Send your first event**. Wait for the status to read **Connected**.
- Keys:
  - Copy the **client-side environment key** (*Environment Settings → Keys*). It goes in `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY`.
  - Create a **server-side key** on the same page. It goes in `FLAGSMITH_SERVER_KEY` and is used only by the simulator, locally.
- If the Experiments page is not available on your plan, ask in the Flagsmith Discord right away: https://discord.gg/hFhxNtXzgm

0.5 **(Optional) Anthropic API key** from https://platform.claude.com. Set a low monthly spend limit. Without a key, the app runs in AI mock mode.

0.6 **Vercel account:** sign in with GitHub. The import happens in Phase 2.

**Acceptance:** `node -v` works, the repo is public on GitHub, the form is submitted, the warehouse shows Connected (or Pending), and both Flagsmith keys are saved somewhere safe.

---

## Phase 1: Flagsmith objects (≈20 min)

Do this in the Flagsmith UI. It's reliable, and the screens make good demo-video footage. A CLI route is given after the UI steps.

1.1 **Create the flag:** *Features → Create Feature*
- Name `onboarding_assist`, **Enabled**, value `control`.
- Add two multivariate options:
  - value `inline_help`, **key/label `inline_help`**
  - value `ai_chat`, **key/label `ai_chat`**
- Leave the flag's own environment weights at 0. The experiment sets the split.

1.2 **Create the metrics:** *Experiments → Metrics → Create Metric*, four times. Copy the names exactly:

| Name | Event name | Measure | Direction |
|---|---|---|---|
| Onboarding completion | `onboarding_completed` | Occurrence | Higher is better |
| Validation errors | `validation_error` | Count | Lower is better |
| Time to complete (s) | `onboarding_duration_seconds` | Mean | Lower is better |
| Help used | `help_used` | Count | Informational |

1.3 **Don't create the experiment yet.** The UI wizard starts it as soon as you create it, and starting locks the flag. You'll create it in Phase 3.2.

**CLI route (optional).** Paste Flagsmith's own prompt from https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent into the agent. It uses Flagsmith CLI v2 (`npm install -g @flagsmith/cli`, then `flagsmith login`). Its flag commands are:
```
flagsmith feature create onboarding_assist --value control --enabled
flagsmith feature variant add onboarding_assist --value inline_help --key inline_help --weight 0
flagsmith feature variant add onboarding_assist --value ai_chat --key ai_chat --weight 0
```
Metrics and the experiment are created through `flagsmith api` calls to `api/v1/environments/<env key>/experiment-metrics/` and `.../experiments/`, and the experiment is started with `.../experiments/<id>/start/`. The prompt's warning applies: **don't use the Flagsmith MCP server for this, because it can't start experiments.**

**Acceptance:** the flag exists with two variations whose keys are `inline_help` and `ai_chat`, and the 4 metrics exist with event names matching §1.2.

---

## Phase 2: App skeleton, control form and instrumentation (≈75 min)

### 2.1 Scaffold (the Next.js app lives in `web/`)
```powershell
cd d:\FlagSmith
npx create-next-app@latest web --ts --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --disable-git --yes
cd web
npm install @flagsmith/flagsmith@^12.4.0 @anthropic-ai/sdk
npm install -D @flagsmith/nodejs@^9.1.0 tsx dotenv
```
Add `"sim": "tsx scripts/simulate.ts"` to `scripts` in `web/package.json`.

Create `web/.env.example`, which is committed:
```
NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY=
FLAGSMITH_SERVER_KEY=
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-opus-5-5
AI_MODE=live
```
Copy it to `web/.env.local`, which is gitignored, and fill in the keys.

Run the **SDK verification** from §0.3 now, and note any differences from this plan in a comment at the top of `src/lib/track.ts`.

### 2.2 `src/lib/experiment.ts`: the only place names are defined
```ts
export const FLAG_KEY = 'onboarding_assist' as const;
export const VARIANTS = ['control', 'inline_help', 'ai_chat'] as const;
export type Variant = (typeof VARIANTS)[number];

export const EVENTS = {
  validationError: 'validation_error',
  helpUsed: 'help_used',
  completed: 'onboarding_completed',
  duration: 'onboarding_duration_seconds',
} as const;

/** Map an SDK flag to a variant. Anything unexpected counts as control. */
export function toVariant(flag: { variant?: unknown; value?: unknown } | null | undefined): Variant {
  const raw = String(flag?.variant ?? flag?.value ?? 'control');
  return raw === 'inline_help' || raw === 'ai_chat' ? raw : 'control';
}
```
⚠ Flagsmith's PayPal example branches on `flag.variant`, the variation's label. Log the raw `flag` once in dev to confirm what control returns.

### 2.3 `src/lib/fields.ts`: the field registry
This is a pure TypeScript module with no React imports, because the simulator imports it. Encode every row of spec §6:
```ts
export type FieldId = 'work_email' | 'legal_name' | 'business_structure' | 'registration_number'
  | 'statement_descriptor' | 'monthly_volume' | 'payout_schedule';

export interface FieldDef {
  id: FieldId;
  label: string;
  type: 'email' | 'text' | 'number' | 'select';
  placeholder?: string;
  options?: string[];
  difficulty: number;           // 0..1, used by the simulator only
  aiValueAllowed: boolean;      // may the current value be sent to /api/assist?
  help: { short: string; example: string; mistake: string };
  quickQuestions: [string, string, string];
}
export const FIELDS: FieldDef[] = [ /* 7 entries from spec §6, in order */ ];
```
`src/lib/validate.ts` exports `validateField(id, value): string | null` with the rules from spec §6 (error message or `null`). `registration_number` is uppercased on blur in **all** arms.

### 2.4 `src/lib/visitor.ts`
`getOrCreateVisitorId()` reads `localStorage['aoa_visitor_id']` and creates `v-${crypto.randomUUID()}` if it's missing. `resetVisitor()` removes it. Both are browser-only.

### 2.5 `src/app/providers.tsx` (client component)
```tsx
'use client';
import flagsmith from '@flagsmith/flagsmith';
import { FlagsmithProvider } from '@flagsmith/flagsmith/react';
import { useEffect, useState, type ReactNode } from 'react';
import { getOrCreateVisitorId } from '@/lib/visitor';

export function Providers({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<string | null>(null);
  useEffect(() => setIdentity(getOrCreateVisitorId()), []);
  if (!identity) return <div className="p-8 text-gray-400">Loading…</div>;
  return (
    <FlagsmithProvider
      flagsmith={flagsmith}
      options={{
        environmentID: process.env.NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY!,
        identity,
        enableEvents: true, // required for exposures and trackEvent
      }}
    >
      {children}
    </FlagsmithProvider>
  );
}
```
Wrap `{children}` in `layout.tsx` with `<Providers>`. Also render `<DemoBanner />` in the layout.

### 2.6 `src/lib/track.ts`
A hook, `useTracker()`, built on `useFlagsmith()`. It exposes:
- `validationError(field)`
- `helpUsed(field, surface)`, deduplicated per field per session with an in-memory `Set`
- `completed(durationSeconds)`, which sends `EVENTS.completed`, then `EVENTS.duration` with `{ value: durationSeconds }`, then `await flagsmith.flushEvents()`

It also registers `pagehide`, which calls `flagsmith.flushEvents()`.
⚠ The `metadata` option key on `trackEvent` is unconfirmed. Check the `.d.ts` file. If there is no metadata option, send events without it. Metrics only need the event name.

### 2.7 `src/components/OnboardingForm.tsx`, rendered by `src/app/page.tsx`
```tsx
'use client';
import { useExperiment } from '@flagsmith/flagsmith/react';
// ...
const flag = useExperiment(FLAG_KEY);          // null until flags load; records the exposure on render
const [timedOut, setTimedOut] = useState(false);
useEffect(() => { const t = setTimeout(() => setTimedOut(true), 4000); return () => clearTimeout(t); }, []);
if (!flag && !timedOut) return <FormSkeleton />; // never flash control before the variant
const variant: Variant = flag ? toVariant(flag) : 'control';
```
- Render the 7 `FieldRow`s from `FIELDS`. Track `activeFieldId` (on focus) in React context, which the chat uses later.
- Record `startedAt` on the first field focus.
- On blur: if the value is non-empty, run `validateField`. If an error appears that wasn't shown before, show it and call `validationError(field)`.
- On submit: validate everything and fire `validationError` for each newly shown error. If all fields are valid, call `completed(seconds)`, then `router.push('/done')`.
- Show a progress label, "n of 7 complete".
- `variant === 'inline_help'` → pass `showInlineHelp` to `FieldRow` (Phase 4).
- `variant === 'ai_chat'` → render `<ChatAssistant />` (Phase 5).
- For now, render placeholders for both. **Visually, the form is identical in every arm.**

### 2.8 Other UI
- `src/app/done/page.tsx`: shows "You're all set 🎉" and a **Start over as a new visitor** button. The button calls `flushEvents`, then `resetVisitor()`, then `location.href = '/'`.
- `DebugBadge.tsx`: shown when the URL has `?debug=1`. It displays the identity, the variant, and whether the flag loaded.
- `DemoBanner.tsx`: the banner text from spec §5.1.

### 2.9 Deploy (needs the human)
Push to GitHub. In Vercel: **Add New → Project → import the repo → Root Directory `web`**. Add the environment variables `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY`, `AI_MODE=mock` (live comes later), and `ANTHROPIC_MODEL=claude-opus-5-5`. Deploy.

**Acceptance:**
- `npm run build` passes with no type errors.
- An incognito visit to `/?debug=1` shows an identity and a variant. A second incognito window may show a different variant.
- DevTools Network shows a Flagsmith identity or flags request using the `v-…` identity. Submitting the valid form sends a request to the Flagsmith events endpoint before `/done` loads.
- Invalid values show errors and fire `validation_error`.
- The Vercel URL works. Add it to the README.

---

## Phase 3: Simulator, experiment start and first traffic (≈45 min)

### 3.1 `web/scripts/behavior-model.ts`
Export the constants from spec §9.1 (personas, bounce, distraction, confusion formula, per-variant probabilities and timings) as a single typed `MODEL` object. Add a comment saying these are assumptions.

### 3.2 Start the experiment (needs the human, before any simulated traffic)
In Flagsmith: *Experiments → Create Experiment*
1. **Setup:** name `AI help on onboarding fields`. Paste the hypothesis from spec §4.1. Select the flag `onboarding_assist`.
2. **Rollout:** 100%. Variation split: `inline_help` 33, `ai_chat` 33, so control gets 34.
3. **Measurement:** primary metric **Onboarding completion**, expected direction **Increase**. Add the other metrics if the wizard allows it.
4. **Review & Launch → Create Experiment.** It starts immediately and locks the flag config.

### 3.3 `web/scripts/simulate.ts`
```ts
import { config } from 'dotenv';
config({ path: '.env.local' });
import { Flagsmith } from '@flagsmith/nodejs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { FIELDS } from '../src/lib/fields';
import { FLAG_KEY, EVENTS, toVariant, type Variant } from '../src/lib/experiment';
import { MODEL } from './behavior-model';

// CLI args: --users 200 --wave w1 --seed 1 --concurrency 10
// Seeded RNG (mulberry32) so runs are reproducible.

const flagsmith = new Flagsmith({
  environmentKey: process.env.FLAGSMITH_SERVER_KEY!, // server-side key
  enableEvents: true,
});

async function visit(i: number) {
  const id = `sim-${wave}-${String(i).padStart(4, '0')}`;
  const flag = await flagsmith.getExperimentFlag(FLAG_KEY, id); // records the exposure
  const variant = toVariant(flag);
  const persona = pickPersona(rng);
  const session = runSession(variant, persona, rng);   // pure function, uses MODEL and FIELDS[].difficulty
  for (const f of session.errors)  flagsmith.trackEvent(EVENTS.validationError, { identifier: id /* ⚠ metadata: { field: f } */ });
  for (const f of session.helped)  flagsmith.trackEvent(EVENTS.helpUsed,        { identifier: id });
  if (session.completed) {
    flagsmith.trackEvent(EVENTS.completed, { identifier: id });
    flagsmith.trackEvent(EVENTS.duration,  { identifier: id, value: session.seconds });
  }
  tally(variant, session);   // per-variant and per-field counters for the local summary
}
// Run visit() over 0..users-1 with a small concurrency pool, then:
await flagsmith.close();      // flushes buffered events; required before exit
// Write sim-output/<wave>.json: { wave, seed, users, model: MODEL, byVariant: {...}, perField: {...}, rawVariantValues: {...} }
// Print a console table: variant | n | completed % | avg errors | help used %
```
`runSession(variant, persona, rng)` returns `{ completed, seconds, errors: FieldId[], helped: FieldId[], abandonedAt?: FieldId, confusedAt: FieldId[] }` and follows spec §9.1 exactly.

### 3.4 Smoke test, then wave 1
```powershell
cd web
npm run sim -- --users 30 --wave smoke --seed 7
```
- The console should show all three variants with roughly equal counts. If every user reads `control`, inspect `rawVariantValues` and fix `toVariant`.
- In Flagsmith, open the experiment's **Exposures** panel. Exposures should appear within minutes, but the first warehouse processing can take longer. While waiting, carry on with Phase 4. Don't block on this.
- Once the smoke test's console output looks right, run wave 1. Don't wait for the dashboard.
```powershell
npm run sim -- --users 200 --wave w1 --seed 1
```

**Sanity check with the default model:** control ≈ 55–65% completion, `inline_help` highest, `ai_chat` in between. If the numbers are far off, re-check `runSession` against spec §9.1.

**Acceptance:** `sim-output/smoke.json` and `sim-output/w1.json` are committed. The console shows all 3 variants. Exposures appear in Flagsmith (or the warehouse is still Pending, in which case note it and re-check at T3:30).

---

## Phase 4: The `inline_help` variant (≈45 min)

- `InlineHelp.tsx`: an ⓘ button next to the label with `aria-label`, `aria-expanded` and an anchored popover. It closes on Esc and on outside click.
- The popover shows `help.short`, then "Example: `help.example`", then "Common mistake: `help.mistake`".
- A **✨ Explain for my business** button streams from `/api/assist` with `{ mode: 'explain', fieldId, context }` into the popover. Until Phase 5 exists, it shows the static text.
- Call `helpUsed(field, 'inline')` on the first open for each field.
- Only `inline_help` renders the ⓘ. The layout must not shift between arms: reserve the icon's space, or put it inline after the label text.

**Acceptance:** using `?debug=1` with "new visitor" until you get `inline_help`, every field shows ⓘ, the popover is correct, and the network shows a `help_used` event once per field. The `control` arm shows no ⓘ.

---

## Phase 5: AI route and the `ai_chat` variant (≈75 min)

### 5.1 `src/lib/assistPrompt.ts`
`buildSystemPrompt()` returns a **static** string, which keeps the prompt-cache prefix stable. It contains:
- the role: setup assistant for the **fictional demo** Acme Pay form
- the rules: help only with this form, at most 80 words, plain language, examples that pass validation, never ask for or repeat emails or registration numbers, remind users to use made-up values
- a `<fields>` block serialised from `FIELDS`: label, rules, help, example and mistake for each field

`buildUserTurn(mode, fieldId, context, question?)` puts the volatile parts in the user message: the active field, the business structure, and the allowed current value.

### 5.2 `src/app/api/assist/route.ts`
```ts
import Anthropic from '@anthropic-ai/sdk';
export const runtime = 'nodejs';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-opus-5-5';

export async function POST(req: Request) {
  // 1. Parse and validate the body: mode in {explain, chat}, fieldId in FIELDS, question <= 300 chars,
  //    history <= 6 turns. Remove any value for a field whose aiValueAllowed is false.
  // 2. Rate limit: in-memory Map<ip, timestamps[]>, 20 requests per 10 minutes, else 429 with a friendly message.
  // 3. Mock mode: if !process.env.ANTHROPIC_API_KEY || process.env.AI_MODE === 'mock',
  //    stream a canned answer from FIELDS (help.short + example), word by word.
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',               // server-side refusal fallback
    output_config: { effort: 'low' },   // short answers; Opus 5.5 defaults to medium
    system: [{ type: 'text', text: buildSystemPrompt(), cache_control: { type: 'ephemeral' } }],
    messages,                           // Anthropic.Beta.BetaMessageParam[]
  });
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(enc.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal') {
          controller.enqueue(enc.encode("I can't help with that one. The hint under the field has the rules."));
        }
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) controller.enqueue(enc.encode('The assistant is busy. Try again in a moment.'));
        else controller.enqueue(enc.encode('The assistant is unavailable right now. The field hint has the rules.'));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
```
Notes:
- Thinking is always on with Opus 5.5 and is hidden by default. Only `text_delta` is forwarded.
- If `fallbacks: 'default'` fails type-checking on the installed SDK version, upgrade `@anthropic-ai/sdk` to the latest release before changing anything else.

### 5.3 `src/components/ChatAssistant.tsx`
- A floating button (bottom-right) labelled **💬 Questions? Ask the Setup Assistant**. It never opens on its own.
- The panel shows a header chip, "Helping with: <active field label>", read from context. It updates as focus moves. If no field is active, it says "Pick a field and ask".
- Three suggestion chips from `quickQuestions`, an input (max 300 characters), and a message list with a streaming assistant bubble. It reads the response with `res.body.getReader()` and a `TextDecoder`.
- Call `helpUsed(activeField, 'chat')` on the first message for each field.
- Esc closes the panel, focus moves to the input when it opens, and the panel is usable on mobile (full-width sheet).

### 5.4 Wire up the inline ✨ button
Point the Phase 4 ✨ button at `/api/assist` (mode `explain`).

### 5.5 Go live (needs the human)
Set `ANTHROPIC_API_KEY` and `AI_MODE=live` in Vercel, then redeploy.

**Acceptance:**
- In mock mode with no key, chat and ✨ stream canned answers.
- In live mode, asking "Can I use my brand name?" on Statement descriptor gets a short, correct answer that respects the 22-character rule.
- No email or registration value appears in the request body (check DevTools).
- `control` and `inline_help` show no chat button.
- **Then run wave 2:** `npm run sim -- --users 200 --wave w2 --seed 2`. Share the live link (spec §9.3).

---

## Phase 6: Judge-facing pages and README (≈60 min)

6.1 **`/experiment` page** (static): hypothesis; the three variants, each with a screenshot from `public/variants/*.png`; the metrics table; the decision rule; how traffic was generated, including the behaviour model in plain words; links to the repo and to `docs/screenshots`.

6.2 **README.md:** replace the stub with the final version.
- One-paragraph pitch and the live demo link
- The experiment: hypothesis, variants, split, identity, metrics with their events, decision rule
- **Results:** screenshots from `docs/screenshots/`, the numbers (enrolled per arm, completion % per arm, lift, 95% credible interval, chance to beat control), the decision, and the per-field table from the simulator
- **How traffic was generated,** stated honestly: how many simulated identities, the model's assumptions and where they live, how many real visitors
- **How Flagsmith is used,** with file links: `experiment.ts`, `providers.tsx`, `OnboardingForm.tsx` (`useExperiment`), `track.ts` (`trackEvent`, `flushEvents`), `simulate.ts` (`getExperimentFlag`, `trackEvent`, `close`)
- Setup steps: clone, `cd web`, `npm i`, `.env.local`, the Flagsmith objects (Phase 1), `npm run dev`, `npm run sim`
- Architecture diagram, limitations and next steps

6.3 **Polish:** check the mobile layout, add an empty-state chip in chat, and make sure the favicon and page title say "Ask or Abandon".

6.4 **At T5:30, run wave 3:** `npm run sim -- --users 200 --wave w3 --seed 3`.

**Acceptance:** the README covers setup and how Flagsmith is used (both are required by the rules), `/experiment` renders on Vercel, and all `sim-output/*.json` files are committed.

---

## Phase 7: Results, video and submission (≈60 min, mostly the human)

7.1 In Flagsmith, open the experiment and click **Refresh results** (at most once every 5 minutes). Capture **3 screenshots** into `docs/screenshots/`:
1. The results scorecards and analysis table: enrolled, winning variation, chance to be best, lift, credible interval
2. The Exposures panel (enrolment per variation over time)
3. The experiment setup: flag, split, metrics

7.2 The agent fills in the README results section and the Track 1 answer in `docs/03-SUBMISSION-DRAFT.md` from the real numbers. **Never invent numbers.** If Flagsmith still shows "Collecting data", say so, and quote the simulator summary clearly labelled as local simulator output.

7.3 **Record the video** (under 3 minutes) using the script in `docs/03-SUBMISSION-DRAFT.md`. Upload it to YouTube (unlisted) or Loom.

7.4 **Optional "ship the winner":** after the screenshots, if the decision rule (spec §4.6) names a winner, use **End Experiment → serve the winning variation**, and show it in the video's last beat. If the result is inconclusive, leave the experiment running and say so.

7.5 **Update the submission:** video URL, live demo URL, the Track 1 walkthrough, and the 3 screenshots. Make the final commit and push **before the deadline**.

---

## 8. Troubleshooting

| Symptom | Check |
|---|---|
| No exposures in Flagsmith | Warehouse is Connected · experiment is **running** · variations have keys · `enableEvents: true` · simulator calls `await flagsmith.close()` · server key belongs to the same environment · SDK versions (JS ≥ 12.4.0, Node `@flagsmith/nodejs` ≥ 9.1.0; the old `flagsmith-nodejs` can't send events) |
| Exposures but 0 conversions | Event name case/spelling vs the metric · conversion sent **before** exposure · events not flushed before navigation |
| "Collecting data" | Fewer than 50 identities per arm or fewer than 5 conversions. Run another wave. |
| Sample-ratio-mismatch warning | Identities served two variants (quarantined). Make sure sim IDs are unique per wave and visitor IDs are stable. |
| Every sim user is `control` | Log `flag` and fix `toVariant`. Check that rollout is 100% and the experiment is running. |
| Events rejected | Timestamps more than 10 days old or more than 24 h in the future, or a batch over 2 MiB. Lower the concurrency. |
| `useExperiment` stays `null` | Wrong client key, or the identity isn't set. The 4 s timeout renders control without an exposure. |
| HTTP 429 from Flagsmith | Lower `--concurrency` to 3–5 |

## 9. Definition of done

- [ ] The live URL serves all 3 variants. The flag decides which one, and the identity is stable.
- [ ] The experiment is running with a hypothesis, 100% rollout, a 34/33/33 split and the primary metric attached.
- [ ] At least 600 simulated identities plus any real ones, with exposures and conversions visible in Flagsmith.
- [ ] Three Flagsmith screenshots in `docs/screenshots/`.
- [ ] The README has setup steps, how Flagsmith is used, results and an honest traffic note.
- [ ] The video is under 3 minutes and its URL is in the submission.
- [ ] Final commit is pushed before the deadline.

## 10. Cut list (apply in order when behind schedule)

1. Drop the ✨ *Explain for my business* AI call. Inline help stays static.
2. Drop the `/experiment` page and put its content in the README.
3. Make chat non-streaming (`client.beta.messages.create`, return JSON).
4. Keep chat in **mock mode only**. It must still render and answer, because the `ai_chat` arm is locked into the experiment.
5. Drop wave 3, but keep at least 150 identities per arm in total.

**Never cut:** the experiment itself, `toVariant`, event names, `flushEvents`/`close`, the README's Flagsmith and setup sections, or the video.
