// Behaviour model for simulated visitors. These numbers are ASSUMPTIONS, not
// measurements: they decide how a simulated visitor acts once Flagsmith has
// assigned their variant. See docs/01-PRODUCT-SPEC.md §9.1.

export const MODEL = {
  personas: [
    { name: "novice", share: 0.45, expertise: 0.2 },
    { name: "intermediate", share: 0.4, expertise: 0.5 },
    { name: "expert", share: 0.15, expertise: 0.85 },
  ],
  /** Exposed but never interacts with the form. */
  bounce: 0.05,
  /** Chance of leaving at each field for unrelated reasons. */
  distraction: 0.01,
  /** Chance of confusion on a field = difficulty × (1 − expertise). */
  whenConfused: {
    /** No help, or help did not resolve the confusion. */
    noHelp: { abandon: 0.12, enterInvalid: 0.5, fixAfterError: 0.7 },
    inline_help: { useHelp: 0.6, resolved: 0.8 },
    ai_chat: { useHelp: 0.35, resolved: 0.9 },
  },
  seconds: {
    fieldBaseMin: 4,
    fieldBaseMax: 8,
    perDifficulty: 10,
    confused: 15,
    errorAndFix: 20,
    inlineHelp: 8,
    chatHelp: 20,
  },
} as const;

export type Persona = (typeof MODEL.personas)[number];
