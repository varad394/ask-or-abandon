# Submission draft (copy into the WeMakeDevs form)

The form can be edited until the deadline. Submit now with placeholders, then update the fields marked 🔁 once you have results.

---

## Part 1: Project details

**Project title**
```
Ask or Abandon: A/B testing AI help on a confusing onboarding form
```

**Which tracks are you entering?**
Track 1: Test Something Real (only this one)

**Demo video** 🔁
- **Now:** record a 30–60 second Loom or unlisted YouTube video showing the repo and this plan ("here's the experiment I'm running; the full demo replaces this video before the deadline"). Paste its URL.
- **Before the deadline:** replace it with the real demo URL (script below).

**GitHub repository**
```
https://github.com/varad394/ask-or-abandon
```
It must be public and have a README. The README stub is already in the repo.

**Live demo or deployment** 🔁
Leave it blank now, and add the Vercel URL (e.g. `https://ask-or-abandon.vercel.app`) once it's deployed.

**What did you build, and what problem does it solve?**
```
Onboarding forms lose people at jargon fields like "statement descriptor" or "business registration number". Teams now add an AI assistant by reflex without measuring whether it helps, or which kind of help works.

Ask or Abandon is a merchant-account onboarding form for a fictional payments company, built to answer that question with a real Flagsmith experiment. One multivariate flag (onboarding_assist) splits visitors three ways:
• control: the plain 7-field form
• inline_help: an ⓘ button on every field with a plain-language explanation, an example, the common mistake, and an AI "Explain for my business" button
• ai_chat: a floating Setup Assistant (Claude) that knows which field you're on and answers questions about it

Both help variants use the same help content; only how the help is delivered differs. The primary metric is onboarding completion. Validation errors are a guardrail, time to complete is secondary, and help usage is a diagnostic.

Who would use it: product and growth engineers deciding whether to ship AI help in their own forms. The repo works as a template: swap in your fields and help text, and you get the same flag, the same events, a traffic simulator and a decision rule.
```

**Which parts of Flagsmith did you use?**
```
• Multivariate feature flag (onboarding_assist) with two labelled variations (inline_help, ai_chat) plus control
• Flagsmith Experimentation: an experiment with a hypothesis, 100% rollout and a 34/33/33 split; deterministic bucketing on the identity; Bayesian results (chance to beat control, lift, 95% credible interval); End Experiment to roll out the winner with the same flag
• Experiment metrics: onboarding_completed (Occurrence, primary), validation_error (Count, guardrail), onboarding_duration_seconds (Mean, secondary), help_used (Count, informational)
• Managed Flagsmith warehouse for event ingestion
• JavaScript/React SDK (@flagsmith/flagsmith): FlagsmithProvider with an anonymous identity and enableEvents, useExperiment (records the exposure on render), trackEvent, flushEvents
• Node.js SDK (@flagsmith/nodejs) for simulated traffic: getExperimentFlag per synthetic identity, trackEvent with an identifier, close() to flush
• Identities: anonymous visitor IDs, so assignment is stable per visitor
```

---

## Part 2: Track details (Track 1 only, skip the others)

**[Track 1] Walk us through your experiment** 🔁
Fill in the `[brackets]` from the Flagsmith results screen. Keep the wording honest.
```
Hypothesis: Contextual help on jargon-heavy onboarding fields increases onboarding completion compared with a plain form. Inline ⓘ help will beat a floating AI chat, because it is visible at the moment of confusion and needs no typing.

Variants: one multivariate flag, onboarding_assist. control = plain form; inline_help = ⓘ help per field plus an AI "explain for my business" button; ai_chat = a floating Claude-powered assistant aware of the current field. Everything else (fields, copy, validation) is identical across arms.

Traffic split: 100% rollout, 34% control / 33% inline_help / 33% ai_chat, bucketed by Flagsmith on the identity. Real visitors get an anonymous ID; simulated visitors get sim-<wave>-<n>.

Metric and events: primary metric "Onboarding completion" = Occurrence of the onboarding_completed event, sent by the app on a successful submit (and by the simulator for completers). Guardrail: Count of validation_error. Secondary: Mean of onboarding_duration_seconds. Diagnostic: Count of help_used. Exposures are recorded by useExperiment (web) and getExperimentFlag (simulator) before any conversion.

Traffic: [N_sim] simulated visitors in 4 waves via the Flagsmith Node SDK, plus [N_real] real visitors from the shared link. The simulator gets each variant from Flagsmith and sends real events. Visitor behaviour comes from a documented model: personas, confusion = field difficulty × (1 − expertise), and per-variant probabilities of noticing help and resolving confusion. The outcome therefore reflects those assumptions; the model is in web/scripts/behavior-model.ts.

Results: [N] enrolled. Completion: control [x]%, inline_help [y]%, ai_chat [z]%. inline_help vs control: lift [+a]%, 95% credible interval [lo, hi], chance to beat control [p]%. ai_chat vs control: lift [+b]%, CI [lo, hi], chance [q]%. Validation errors per visitor: [..]. Per-field (simulator log): most abandonment in control was at Statement descriptor and Registration number, the two hardest fields; inline help cut abandonment there by [..].

Decision: [inline_help reached ≥95% and errors did not increase, so it was rolled out with End Experiment → serve inline_help] / [inconclusive: no variant reached 95%, so the experiment keeps running and nothing ships yet].
```

**[Track 1] Experiment results (screenshots, up to 3)** 🔁
1. Results: scorecards and analysis table
2. Exposures panel: enrolment per variation over time
3. Experiment setup: flag, split and metrics

---

## Part 3: Feedback

Draft based on what the docs show. **Edit it after building to reflect what you actually hit.**
```
Liked: Experimentation runs on the multivariate flags I already had, so the "versions behind a flag" part was free. The SDK surface is small and clear: useExperiment records the exposure, trackEvent records the conversion, and flushEvents/close make sure nothing is lost. The Bayesian output (chance to beat control, credible interval, a "collecting data" state below 50 identities per arm, the sample-ratio-mismatch warning) makes the result easy to explain instead of chasing p-values. The managed warehouse meant no infrastructure, and the copy-paste setup prompt for coding agents is a great on-ramp.

Would improve: (1) a clearer view of first-event latency; while the warehouse is processing, it's hard to tell whether events are arriving. A live "last events received" feed would help. (2) More JS/Node examples for event metadata and traits. (3) A REST/curl example for sending events in the experimentation docs, for load testing and simulations without an SDK. (4) The ability to start experiments from the MCP server. (5) Per-property breakdowns (e.g. a metric filtered by event metadata) to analyse which form field drove the change.

Next: segment-level results (new vs returning, mobile vs desktop) and a results API/webhook so the winning variant can be announced in Slack automatically.
```

---

## Demo video script (under 3:00)

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | The control form, hovering over "Statement descriptor" | "Onboarding forms lose people at jargon fields. Teams add AI assistants by reflex. Does it help, and what kind?" |
| 0:20–1:00 | `/?debug=1` → "new visitor" ×3 to show control → inline_help (open ⓘ and ✨) → ai_chat (ask "Can I use my brand name?") | "One Flagsmith multivariate flag decides which of three versions you get, stable per visitor." |
| 1:00–1:40 | Flagsmith: the flag and its variations → the experiment setup (hypothesis, 100% rollout, 34/33/33) → the metrics | "The experiment runs on that flag. The primary metric is completion, from the onboarding_completed event. Errors are the guardrail." |
| 1:40–1:55 | Code: `useExperiment`, `trackEvent`, the `simulate.ts` loop | "Exposure is recorded on render and conversion on submit. The simulator gets real assignments from Flagsmith and sends real events." |
| 1:55–2:35 | The Flagsmith results screen and the per-field table in the README | "Here's what happened: [winner, chance to beat control, lift, interval]. Most drop-off was at statement descriptor." |
| 2:35–2:55 | End Experiment → serve the winner, or the inconclusive state | "Decision rule: 95% and no extra errors. [Shipped with the same flag / keeping it running.]" |
| 2:55–3:00 | The repo URL | "Traffic is simulated with a documented behaviour model, and the repo is a template for your own form." |
