# Ask or Abandon: notes for coding agents

- Start with `docs/PROGRESS.md` (current status, IDs, what is left), then follow `docs/02-BUILD-PLAN.md` phase by phase. Pass each phase's acceptance checks before moving on.
- `docs/01-PRODUCT-SPEC.md` is the source of truth for names: the flag key `onboarding_assist`, the variants `control`, `inline_help` and `ai_chat`, the event names, and the field ids.
- The Next.js app lives in `web/`. The simulator is in `web/scripts/`.
- Flag and event names are defined only in `web/src/lib/experiment.ts`. They must match the Flagsmith metrics exactly (case-sensitive).
- Flagsmith Experimentation SDK methods are beta. Verify the names against the installed `.d.ts` files before using them (build plan §0.3).
- Never put `FLAGSMITH_SERVER_KEY` or `ANTHROPIC_API_KEY` in a `NEXT_PUBLIC_` variable, and never commit `.env*` files except `.env.example`.
- Never send `work_email` or `registration_number` values to `/api/assist`.
- Never invent experiment numbers. Results come from the Flagsmith results screen or `web/sim-output/*.json`, labelled as such.
- On deadline pressure, apply the cut list (build plan §10) instead of extending scope.
- The machine is Windows: use PowerShell-compatible commands. Commit and push at the end of each phase.
- Commit messages: no `Co-Authored-By` or other attribution lines (owner's rule). Update `docs/PROGRESS.md` after each chunk of work.
