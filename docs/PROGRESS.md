# Progress tracker

Updated: 2026-11-30, ~03:35 IST. Plan: [02-BUILD-PLAN.md](02-BUILD-PLAN.md). Spec: [01-PRODUCT-SPEC.md](01-PRODUCT-SPEC.md).

## Status by phase

| Phase | Status | Notes |
|---|---|---|
| 0. Human setup | 🟡 Partly done | ✅ Node installed (v26.13.1) · ✅ repo pushed · ✅ Flagsmith account, CLI login, warehouse, keys · ⬜ form submitted · ⬜ Vercel |
| 1. Flagsmith objects | ✅ Done (CLI) | Flag `onboarding_assist` (310433) with variations `inline_help` (40635) and `ai_chat` (40636); metrics 2857–2860; experiment **3102 running** since 21:58 UTC |
| 2. App skeleton, control form, events | ✅ Code done | `npm run build` passes. Not yet tested against a real Flagsmith environment (needs keys). |
| 3. Simulator | ✅ Smoke (30) and wave 1 (200) sent | Flagsmith assigned all 3 variants and enrolled every identity; the warehouse received the events (5 event types). Local wave-1 summary in `web/sim-output/w1.json`. |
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

## Flagsmith setup done through the CLI (reproducible)

Project `AskorAbandon` (57133), environment **Development** (client key `Fr8xcUQoNWxvcS2fbnDmxd`).

```bash
flagsmith login
flagsmith feature create onboarding_assist --value control --enabled -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
flagsmith feature variant add onboarding_assist --value inline_help --key inline_help --weight 0 -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
flagsmith feature variant add onboarding_assist --value ai_chat --key ai_chat --weight 0 -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
# metrics: POST api/v1/environments/<env key>/experiment-metrics/  {name, aggregation, direction, definition:{version:1,event}}
# experiment: POST api/v1/environments/<env key>/experiments/ (feature, hypothesis, metrics, experiment_rollout 100% / 33 / 33)
flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/experiments/3102/start/ -X POST
# server-side key for the simulator: POST api/v1/environments/<env key>/api-keys/ (written to web/.env.local, never committed)
```

## Next steps (in order)

1. **You:** submit the hackathon form with placeholders (`docs/03-SUBMISSION-DRAFT.md`).
2. **You:** open `http://localhost:3000/?debug=1` after `cd web; npm run dev` and check that the badge shows a variant and `in experiment: true`; click "new visitor" a few times to see all three.
3. **You:** deploy on Vercel (root directory `web`, env vars `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY=Fr8xcUQoNWxvcS2fbnDmxd`, `AI_MODE=mock`, `ANTHROPIC_MODEL=claude-opus-5-5`). Add `ANTHROPIC_API_KEY` and `AI_MODE=live` when ready.
4. Wave 2 (`--users 200 --wave w2 --seed 2`) at about T+4:30 and wave 3 (`--wave w3 --seed 3`) at about T+5:30. Share the live link for real traffic.
5. Refresh results in Flagsmith, take 3 screenshots into `docs/screenshots/`, finalise the README, record the video, update the submission.

## Open questions and risks

- The deadline is about 10:00 IST on Nov 30 (from your timer). Confirm it on the form.
- The first warehouse event can take hours to process, so do Flagsmith setup (step 2) as early as possible.
- The browser-side SDK flow (exposure + events) is untested until the keys exist.
