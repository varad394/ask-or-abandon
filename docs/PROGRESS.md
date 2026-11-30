# Progress tracker and handoff

Updated: 2026-11-30 (after submission). Deadline: about **10:00 IST on 2026-11-30** (from the owner's timer; the hackathon page originally said 20:00 IST on Nov 29, so confirm on the submission form). Nothing may be committed after the deadline.

Read in this order: this file → [02-BUILD-PLAN.md](02-BUILD-PLAN.md) (phases, cut list, troubleshooting) → [01-PRODUCT-SPEC.md](01-PRODUCT-SPEC.md) (names and design) → [03-SUBMISSION-DRAFT.md](03-SUBMISSION-DRAFT.md) (form text and video script). Repo rules for agents are in [../CLAUDE.md](../CLAUDE.md).

---

## 1. Handoff summary (for the next agent)

- **Code is complete for Phases 2–5** (form, inline help, AI chat, assist API, simulator, `/experiment`, `/done`). `npm run build` passes.
- **The Flagsmith experiment is set up and running** (experiment id `3102`), created through the Flagsmith CLI. Simulated traffic so far: smoke (30) and wave 1 (200).
- **Done 08:35 IST:** waves 2 and 3 sent (631 enrolled), Flagsmith results refreshed, README results section and `docs/SUBMISSION-FINAL.md` filled in. **inline_help wins** (96.2% chance to beat control, errors −39%).
- **Done 09:25 IST:** Flagsmith screenshots in `docs/screenshots/`, demo video recorded (2:34, kept outside the repo), Vercel build passes with Root Directory `web`, live URL https://ask-or-abandon.vercel.app added to the docs.
- **After submission:** Vercel fixed (Framework Preset was "Other"; now Next.js). Video at https://youtu.be/Xmyn9IoVmWk. New landing page at `/` (pitch, animated workflow and architecture diagrams, results, resources); the form moved to `/try` and only `/try` and `/done` load Flagsmith.
- **Optional:** End Experiment → serve inline_help.
- **Commit rules from the owner:** commit and push often; **no `Co-Authored-By` or any attribution lines** in commit messages; keep this file updated after every chunk of work; commit everything before stopping.

## 2. Status by phase

| Phase | Status | Notes |
|---|---|---|
| 0. Setup | 🟡 | ✅ Node v26.13.1 (`C:\Program Files\nodejs`) · ✅ GitHub repo · ✅ Flagsmith account, CLI login, warehouse, keys · ⬜ hackathon form submitted (owner) · ⬜ Vercel (owner) |
| 1. Flagsmith objects | ✅ | Done with the CLI. IDs in §4. |
| 2. App skeleton, control form, events | ✅ | Build passes. Local dev server returns 200. Owner still to confirm the `?debug=1` badge in a browser. |
| 3. Simulator and experiment start | ✅ | Experiment started 2026-11-29 21:58 UTC. Smoke (30) and wave 1 (200) sent; all identities enrolled; the warehouse received events for all 5 event types. |
| 4. `inline_help` variant | ✅ | ⓘ popover with explanation, example, common mistake, ✨ Explain for my business |
| 5. AI route and `ai_chat` variant | ✅ code | Mock mode tested locally. Live mode needs `ANTHROPIC_API_KEY` (optional, owner). |
| 6. `/experiment` page, README | 🟡 | Page done. README has setup and Flagsmith usage; the results section is still a placeholder. |
| 7. Results, video, submission | 🟡 | Results ✅ · screenshots ✅ · video recorded ✅ · video link, live domain, form ⬜ |

## 3. Simulated traffic so far

| Wave | Visitors | Seed | File | Control / inline_help / ai_chat (visitors) | Completion % (local summary) |
|---|---|---|---|---|---|
| smoke | 30 | 7 | `web/sim-output/smoke.json` | 8 / 13 / 9 | 75.0 / 53.8 / 77.8 |
| w1 | 200 | 1 | `web/sim-output/w1.json` | 72 / 63 / 65 | 66.7 / 65.1 / 72.3 |
| w2 | 200 | 2 | `web/sim-output/w2.json` | 68 / 66 / 66 | 60.3 / 78.8 / 78.8 |
| w3 | 200 | 3 | `web/sim-output/w3.json` | 59 / 73 / 68 | 66.1 / 78.1 / 63.2 |

**Flagsmith results (2026-11-30 02:54 UTC, 631 enrolled):** completion control 64.4% (134/208), inline_help 73.0% (157/215, lift +13.3%, CI [−1.4%, +28.1%], 96.2% to beat control), ai_chat 71.6% (149/208, lift +11.2%, CI [−3.6%, +25.9%], 93.2%). Errors per visitor 0.51 / 0.31 / 0.36.

These are the simulator's own counts, not Flagsmith results. At this sample size they are mostly noise. Flagsmith's results screen is the source for the write-up.

Next waves:
```powershell
cd d:\FlagSmith\web
npm run sim -- --users 200 --wave w2 --seed 2   # around 04:30–05:00 IST
npm run sim -- --users 200 --wave w3 --seed 3   # around 05:30–06:00 IST
```
Use a **new wave name** for every run, because identities are `sim-<wave>-<n>` and reusing them would send duplicate events.

## 4. Flagsmith reference (no secrets here)

| Item | Value |
|---|---|
| Organisation | `AskorAbandon` (42760) |
| Project | `AskorAbandon` (57133) |
| Environment | **Development**; client-side key `Fr8xcUQoNWxvcS2fbnDmxd` (public by design) |
| Flag | `onboarding_assist` (310433), default value `control` |
| Variations | `inline_help` (option 40635), `ai_chat` (option 40636) |
| Metrics | 2857 Onboarding completion (`onboarding_completed`, occurrence, up) · 2858 Validation errors (`validation_error`, count, down) · 2859 Time to complete (s) (`onboarding_duration_seconds`, mean, down) · 2860 Help used (`help_used`, count, informational) |
| Experiment | **3102** "AI help on onboarding fields", running, 100% rollout, control 34 / inline_help 33 / ai_chat 33 |
| Warehouse | Managed Flagsmith warehouse, connection 14187 |
| Other flag | `show_demo_button` (310432) existed before this work. Leave it alone. |

### Using the Flagsmith CLI
- Installed globally: `npm install -g @flagsmith/cli` (v2.0.0). On this machine the binary is `C:\Users\Ajay\AppData\Roaming\npm\flagsmith.cmd`. In Git Bash, add both `/c/Program Files/nodejs` and `/c/Users/Ajay/AppData/Roaming/npm` to `PATH`.
- Credentials live in the OS keychain (`flagsmith auth status`). If the session expired, run `flagsmith login --no-browser` in the background and give the owner the printed URL to open.
- Useful commands:
```bash
flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/experiments/3102/            # status and config
flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/warehouse-connections/         # events received
flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/experiments/3102/results/refresh/ -X POST   # at most every 5 min
flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/experiments/3102/results/
```
- How the objects were created (for the README and reproducibility):
```bash
flagsmith feature create onboarding_assist --value control --enabled -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
flagsmith feature variant add onboarding_assist --value inline_help --key inline_help --weight 0 -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
flagsmith feature variant add onboarding_assist --value ai_chat --key ai_chat --weight 0 -p 57133 -e Fr8xcUQoNWxvcS2fbnDmxd
# metrics:    POST api/v1/environments/<env>/experiment-metrics/  {"name","aggregation","direction","definition":{"version":1,"event":"<event>"}}
# experiment: POST api/v1/environments/<env>/experiments/  {"feature":310433,"name","hypothesis","metrics":[{"metric":2857,"expected_direction":"increase"},...],
#             "experiment_rollout":{"enabled":true,"rollout_percentage":100,"feature_state_value":{"type":"string","value":"control"},
#             "multivariate_feature_state_values":[{"multivariate_feature_option":40635,"percentage_allocation":33},{"multivariate_feature_option":40636,"percentage_allocation":33}]}}
# start:      POST api/v1/environments/<env>/experiments/3102/start/
# server key: POST api/v1/environments/<env>/api-keys/ {"name":"ask-or-abandon simulator"}  → value starts with "ser."
```

## 5. Secrets and environment

`web/.env.local` exists **only on the owner's machine** and is gitignored. It contains:
```
NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY=Fr8xcUQoNWxvcS2fbnDmxd
FLAGSMITH_SERVER_KEY=ser.…        # simulator only
ANTHROPIC_API_KEY=                # empty → AI runs in mock mode
ANTHROPIC_MODEL=claude-opus-5-5
AI_MODE=mock
```
If you're working on another machine, recreate it from `web/.env.example`. Get a server key either by asking the owner, or with `flagsmith api api/v1/environments/Fr8xcUQoNWxvcS2fbnDmxd/api-keys/ -X POST -f name="simulator 2"` after `flagsmith login`. Never commit it and never print it.

## 6. What is left

### Owner (needs a person)
1. **Submit the hackathon form** with placeholders now (`docs/03-SUBMISSION-DRAFT.md`), and update it at the end.
2. **Browser check:** run `cd web; npm run dev` and open http://localhost:3000/try?debug=1. The badge should show a variant and `in experiment: true`. "new visitor ↻" should show all three versions.
3. **Deploy on Vercel:** import `varad394/ask-or-abandon`, set Root Directory to `web`, and add the env vars `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY=Fr8xcUQoNWxvcS2fbnDmxd`, `AI_MODE=mock` and `ANTHROPIC_MODEL=claude-opus-5-5`. Put the URL in this file and the README.
4. **Optional, live AI:** create an `ANTHROPIC_API_KEY` at platform.claude.com with a spend limit. Add it with `AI_MODE=live` in Vercel and `web/.env.local`.
5. Share the live link for real traffic.
6. **Screenshots** from the Flagsmith dashboard (Experiments → AI help on onboarding fields): the results table, the Exposures panel, and the experiment setup. Save them in `docs/screenshots/`.
7. **Record the video** (script in `docs/03-SUBMISSION-DRAFT.md`), upload it unlisted, and put the URL in the form.

### Agent (can be done without the owner)
1. Run waves 2 and 3 (§3) at the suggested times.
2. After each wave, refresh the results through the CLI (§4) and record the numbers here. Never invent numbers.
3. Finalise `README.md`: live URL, the results section with numbers from `results/` and screenshots, the per-field table from `web/sim-output/*.json` (labelled as simulator output), and the CLI setup steps from §4.
4. Fill the `[brackets]` in `docs/03-SUBMISSION-DRAFT.md` (the Track 1 walkthrough) from the real results.
5. Optional polish from build plan §13 (stretch) only if everything above is done.
6. Final commit and push before the deadline, then update this file.

## 7. Verified facts and gotchas

- `@flagsmith/flagsmith` 12.6: `useExperiment(name)` returns `IFlagsmithFeature | null`. Its `.variant` is the variation key, and `.experiment.inExperiment` says whether the identity is enrolled. `trackEvent(event, { value?, metadata? })` and `flushEvents()` both exist.
- `@flagsmith/nodejs` 9.5: `getExperimentFlag(name, identifier)` returns `variant` = the key, or `"control"`. `trackEvent(event, { identifier, value?, metadata? })` and `close()` both exist. All of these throw without `enableEvents: true`.
- Next.js 16 with `cacheComponents` rejects `export const runtime`, so it was removed (Node is the default). Read `web/node_modules/next/dist/docs/` before using unfamiliar Next APIs (see `web/AGENTS.md`).
- `web/.gitignore` ignores `.env*` except `.env.example`.
- The experiment is **running**, so the flag's variations are locked. Don't change the flag or the metric event names.
- The AI route never forwards `work_email` or `registration_number`, and it is rate limited to 20 requests per 10 minutes per IP.
