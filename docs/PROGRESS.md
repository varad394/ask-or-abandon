# Progress tracker

Updated: 2026-11-30, ~03:45 IST. Plan: [02-BUILD-PLAN.md](02-BUILD-PLAN.md). Spec: [01-PRODUCT-SPEC.md](01-PRODUCT-SPEC.md).

## Status by phase

| Phase | Status | Notes |
|---|---|---|
| 0. Human setup | 🟡 Partly done | ✅ Node installed (v26.13.1) · ✅ repo pushed · ⬜ form submitted · ⬜ Flagsmith account, warehouse, keys · ⬜ Vercel |
| 1. Flagsmith objects | ⬜ Waiting on you | Flag `onboarding_assist` with variations `inline_help` and `ai_chat`, and 4 metrics (plan §1) |
| 2. App skeleton, control form, events | ✅ Code done | `npm run build` passes. Not yet tested against a real Flagsmith environment (needs keys). |
| 3. Simulator | ✅ Code done · ⬜ not run against Flagsmith | Dry run (3,000 visitors, local only): control 56.8%, inline_help 71.7%, ai_chat 67.3% completion, matching the plan's sanity check |
| 4. `inline_help` variant | ✅ Code done | ⓘ popover with explanation, example, common mistake and ✨ Explain for my business |
| 5. AI route and `ai_chat` variant | ✅ Code done | `/api/assist` streams from Claude (`claude-opus-5-5`, low effort, refusal fallbacks). Mock mode tested locally; live mode needs `ANTHROPIC_API_KEY`. |
| 6. `/experiment` page, README | 🟡 Page done | README still needs the final version once there are results |
| 7. Results, video, submission | ⬜ Not started | |

## What's built (in `web/`)

- `src/lib/experiment.ts`: flag key, variant keys and event names (the only place they are defined)
- `src/lib/fields.ts`: the 7-field registry (labels, rules, help text, difficulty, quick questions)
- `src/lib/validate.ts`: identical validation in every arm
- `src/lib/visitor.ts`: anonymous `v-<uuid>` identity in localStorage
- `src/lib/track.ts`: `trackEvent` wrappers (`validation_error`, `help_used` once per field, `onboarding_completed`, `onboarding_duration_seconds`) and `flushEvents`
- `src/app/providers.tsx`: `FlagsmithProvider` with the identity and `enableEvents: true`
- `src/components/OnboardingForm.tsx`: `useExperiment('onboarding_assist')` (records the exposure), shows a skeleton until flags load and falls back to control after 4 s
- `src/components/InlineHelp.tsx`, `ChatAssistant.tsx`, `DebugBadge.tsx` (`?debug=1`), `DemoBanner.tsx`
- `src/app/api/assist/route.ts`: streaming Claude route with mock mode, a per-IP rate limit, and input caps. It never forwards email or registration number values.
- `src/app/done`, `src/app/experiment`: success page and judge-facing explainer
- `scripts/simulate.ts` and `scripts/behavior-model.ts`: simulated traffic (`npm run sim`)

## SDK facts verified in the installed packages

- `@flagsmith/flagsmith` 12.6: `useExperiment(name)` returns `IFlagsmithFeature | null`, with `.variant` holding the variation key and `.experiment.inExperiment`. `trackEvent(event, { value?, metadata? })` and `flushEvents()` exist.
- `@flagsmith/nodejs` 9.5: `getExperimentFlag(name, identifier)` returns a flag whose `variant` is the variation key, or `"control"` for the control bucket. `trackEvent(event, { identifier, value?, metadata? })` and `close()` exist. All of them throw without `enableEvents: true`.
- Next.js 16 with `cacheComponents` rejects `export const runtime`, so it was removed. The Node runtime is the default.

## Next steps (in order)

1. **You:** submit the hackathon form with placeholders (`docs/03-SUBMISSION-DRAFT.md`).
2. **You:** set up Flagsmith: create the project, enable the warehouse and send the first event, copy the client-side key, and create a server-side key.
3. **You:** create the flag and the 4 metrics (plan §1). **Don't create the experiment yet.**
4. Create `web/.env.local` from `web/.env.example` with both Flagsmith keys. Then run `npm run dev` and open `http://localhost:3000/?debug=1` to check that the variant shows up.
5. **You:** create and start the experiment (plan §3.2: 100% rollout, 33/33 split, primary metric Onboarding completion).
6. Run the smoke test `npm run sim -- --users 30 --wave smoke --seed 7`, check the console shows all 3 variants, then run wave 1: `npm run sim -- --users 200 --wave w1 --seed 1`.
7. **You:** deploy on Vercel (root directory `web`, env vars `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY`, `AI_MODE=mock`, `ANTHROPIC_MODEL=claude-opus-5-5`). Add `ANTHROPIC_API_KEY` and `AI_MODE=live` when ready.
8. Run waves 2 and 3, share the link, take screenshots, finalise the README, record the video and update the submission.

## Open questions and risks

- The deadline is about 10:00 IST on Nov 30 (from your timer). Confirm it on the form.
- The first warehouse event can take hours to process, so do Flagsmith setup (step 2) as early as possible.
- The browser-side SDK flow (exposure + events) is untested until the keys exist.
