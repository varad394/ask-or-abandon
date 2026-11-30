# Final submission (copy-paste into the WeMakeDevs form)

Status as of 2026-11-30 09:20 IST. Results are from the Flagsmith results API, refreshed 2026-11-30 02:54 UTC (08:24 IST). Fields marked ⚠ still need a person or a later number.

| Item | Status |
|---|---|
| Code (form, 3 variants, assist API, simulator, `/experiment`, `/done`) | ✅ done, `npm run build` passes |
| Flagsmith flag, 4 metrics, experiment 3102 | ✅ running since 2026-11-29 21:58 UTC |
| Simulated traffic in Flagsmith | ✅ 630 identities in 4 waves (smoke 30, w1/w2/w3 200 each) + 1 real visitor = 631 enrolled |
| Flagsmith results | ✅ computed; inline_help meets the decision rule (96.2% chance to beat control, errors down) |
| Live demo (Vercel) | ⚠ build passes; production URL still being sorted out |
| Screenshots in `docs/screenshots/` | ✅ 1-results, 1b-results-table, 2-exposures, 3-setup |
| Demo video | ✅ recorded (2:34); ⚠ upload and paste link |
| Hackathon form | ⚠ owner submits |

---

## Project title
```
Ask or Abandon: A/B testing AI help on a confusing onboarding form
```

## Track
Track 1: Test Something Real

## GitHub repository
```
https://github.com/varad394/ask-or-abandon
```

## Live demo ⚠
```
<Vercel production URL, once it serves the app>
```

## Demo video ⚠
```
<YouTube unlisted / Loom URL>
```

## What did you build, and what problem does it solve?
```
Onboarding forms lose people at jargon fields like "statement descriptor" or "business registration number". Teams now add an AI assistant by reflex without measuring whether it helps, or which kind of help works.

Ask or Abandon is a merchant-account onboarding form for a fictional payments company (Acme Pay), built to answer that question with a real Flagsmith experiment. One multivariate flag (onboarding_assist) splits visitors three ways:
• control: the plain 7-field form
• inline_help: an ⓘ button on every field with a plain-language explanation, an example, the common mistake, and an AI "Explain for my business" button
• ai_chat: a floating Setup Assistant (Claude) that knows which field you're on and answers questions about it

Both help variants use the same help content; only how help is delivered differs. The primary metric is onboarding completion. Validation errors are a guardrail, time to complete is secondary, and help usage is diagnostic.

Who would use it: product and growth engineers deciding whether to ship AI help in their own forms. The repo is a template: swap in your fields and help text and you get the same flag, events, traffic simulator and decision rule.
```

## Which parts of Flagsmith did you use?
```
• Multivariate feature flag (onboarding_assist) with two keyed variations (inline_help, ai_chat) plus control
• Flagsmith Experimentation: experiment with a hypothesis, 100% rollout, 34/33/33 split, deterministic bucketing on identity, Bayesian results (chance to beat control, lift, 95% credible interval)
• Experiment metrics: onboarding_completed (Occurrence, primary), validation_error (Count, guardrail), onboarding_duration_seconds (Mean, secondary), help_used (Count, informational)
• Managed Flagsmith warehouse for event ingestion
• Flagsmith CLI v2 to create the flag, variations, metrics and experiment, and to start it and read results
• JavaScript/React SDK (@flagsmith/flagsmith): FlagsmithProvider with an anonymous identity and enableEvents, useExperiment (records exposure on render), trackEvent, flushEvents
• Node.js SDK (@flagsmith/nodejs) for simulated traffic: getExperimentFlag per synthetic identity, trackEvent with identifier, close() to flush
• Identities: anonymous visitor IDs so assignment is stable per visitor
```

## [Track 1] Walk us through your experiment
```
Hypothesis: Contextual help on jargon-heavy onboarding fields increases onboarding completion compared with a plain form. Inline ⓘ help will beat a floating AI chat because it is visible at the moment of confusion and needs no typing.

Variants: one multivariate flag, onboarding_assist. control = plain form; inline_help = ⓘ help per field plus an AI "explain for my business" button; ai_chat = a floating Claude-powered assistant aware of the current field. Fields, copy and validation are identical across arms.

Traffic split: 100% rollout, 34% control / 33% inline_help / 33% ai_chat, bucketed by Flagsmith on the identity. Real visitors get an anonymous ID; simulated visitors get sim-<wave>-<n>.

Metric and events: primary metric "Onboarding completion" = Occurrence of onboarding_completed, sent on a successful submit (and by the simulator for completers). Guardrail: Count of validation_error. Secondary: Mean of onboarding_duration_seconds. Diagnostic: Count of help_used. Exposures are recorded by useExperiment (web) and getExperimentFlag (simulator) before any conversion.

Traffic: 630 simulated visitors in 4 waves via the Flagsmith Node SDK, plus 1 real visitor. Flagsmith assigns every variant and receives real exposure and conversion events; only visitor behaviour is simulated, from a documented model (personas, confusion = field difficulty × (1 − expertise), per-variant chances of noticing help and resolving confusion) in web/scripts/behavior-model.ts. The outcome therefore reflects those assumptions, and we say so.

Results (Flagsmith, 631 enrolled: control 208 / inline_help 215 / ai_chat 208):
• Completion: control 64.4% (134/208), inline_help 73.0% (157/215), ai_chat 71.6% (149/208).
• inline_help vs control: lift +13.3%, 95% credible interval [−1.4%, +28.1%], chance to beat control 96.2%.
• ai_chat vs control: lift +11.2%, 95% CI [−3.6%, +25.9%], chance to beat control 93.2%.
• Guardrail, validation errors per visitor: control 0.51, inline_help 0.31 (−38.9%, CI [−56.8%, −20.9%]), ai_chat 0.36 (−29.3%, CI [−49.2%, −9.3%]). Both help variants reduced errors.
• Secondary, time to complete: both help variants were slower (inline_help +18.9%, ai_chat +24.0%), because reading help takes time.
• Per field (simulator log): in control, most abandonment was at Statement descriptor (21) and Registration number (16), the two hardest fields. Inline help cut these to 9 and 9; chat to 8 and 10.

Decision: inline_help passes our rule (≥95% chance to beat control on completion and no increase in validation errors), so it is the winner and gets rolled out to everyone with the same flag (End Experiment → serve inline_help). ai_chat also helped but stayed just under the bar (93.2%). The trade-off is ~19% longer completion time, which we accept for +13% completion and ~39% fewer errors. Caveats: the win is close to the 95% threshold, the results were checked more than once while traffic was arriving, and behaviour is simulated, so a real-traffic rerun is the next step.
```

## [Track 1] Screenshots (up to 3)
Upload these from `docs/screenshots/`:
1. `1-results.png`: 631 enrolled, winning variation inline_help, 96% chance to be best, +13.3% lift, analysis chart
2. `2-exposures.png`: enrolment per variation over time (208 / 208 / 215)
3. `3-setup.png`: "96% Winner Probability Confirmed", hypothesis, flag, primary metric, 34/33/33 rollout

Spare: `1b-results-table.png` (per-variant table with credible intervals).

## Feedback
```
Liked: Experimentation runs on the multivariate flags I already had, so the "versions behind a flag" part was free. The SDK surface is small: useExperiment records the exposure, trackEvent records the conversion, flushEvents/close make sure nothing is lost. The Flagsmith CLI let a coding agent create the flag, metrics and experiment end to end. The Bayesian output (chance to beat control, credible interval, a "collecting data" state, sample-ratio-mismatch warning) is easy to explain. The managed warehouse meant no infrastructure.

Would improve: (1) first-event latency is opaque; the warehouse connection stays in "created" status and results stay empty with no indication of why. A live "last events received" feed on the experiment would help. (2) More JS/Node examples for event metadata and traits. (3) A REST/curl example for sending events, for simulations without an SDK. (4) Starting experiments from the MCP server. (5) Metric breakdowns by event metadata, to see which form field drove a change.

Next: segment-level results (new vs returning, mobile vs desktop) and a results webhook so the winning variant can be announced automatically.
```

## Video script
Use the table at the end of [03-SUBMISSION-DRAFT.md](03-SUBMISSION-DRAFT.md) (under 3:00).
