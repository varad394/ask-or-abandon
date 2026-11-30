// Experiment results shown on the landing page. Single source for every number on the site.
// Flagsmith numbers: experiment 3102 results screen / API, as of 2026-11-30 02:54 UTC.
// Per-field numbers: summed from web/sim-output/{smoke,w1,w2,w3}.json (simulator log, not Flagsmith).

import type { FieldId } from "./fields";

export const REPO = "https://github.com/varad394/ask-or-abandon";
export const YOUTUBE_ID = "Xmyn9IoVmWk";
export const YOUTUBE_URL = `https://youtu.be/${YOUTUBE_ID}`;

export const RESULTS_AS_OF = "30 Nov 2026, 02:54 UTC";

export const ENROLLED = { total: 631, simulated: 630, real: 1 };

export type ArmKey = "control" | "inline_help" | "ai_chat";

export interface Arm {
  key: ArmKey;
  name: string;
  enrolled: number;
  completed: number;
  completionPct: number;
  /** Relative lift vs control on completion, %. */
  lift?: number;
  ci?: [number, number];
  chanceToBeatControl?: number;
  errorsPerVisitor: number;
  errorsChangePct?: number;
  timeChangePct?: number;
}

export const ARMS: Arm[] = [
  {
    key: "control",
    name: "Plain form",
    enrolled: 208,
    completed: 134,
    completionPct: 64.4,
    errorsPerVisitor: 0.51,
  },
  {
    key: "inline_help",
    name: "Inline ⓘ help",
    enrolled: 215,
    completed: 157,
    completionPct: 73.0,
    lift: 13.3,
    ci: [-1.4, 28.1],
    chanceToBeatControl: 96,
    errorsPerVisitor: 0.31,
    errorsChangePct: -38.9,
    timeChangePct: 18.9,
  },
  {
    key: "ai_chat",
    name: "AI chat assistant",
    enrolled: 208,
    completed: 149,
    completionPct: 71.6,
    lift: 11.2,
    ci: [-3.6, 25.9],
    chanceToBeatControl: 93,
    errorsPerVisitor: 0.36,
    errorsChangePct: -29.3,
    timeChangePct: 24.0,
  },
];

/** Abandonments per field, control arm, simulator log (207 simulated control visitors). */
export const CONTROL_DROPOFF: Record<FieldId, number> = {
  work_email: 2,
  legal_name: 5,
  business_structure: 9,
  registration_number: 16,
  statement_descriptor: 21,
  monthly_volume: 5,
  payout_schedule: 5,
};

/** Same, inline_help arm (215 simulated visitors), for the before/after comparison. */
export const INLINE_DROPOFF: Record<FieldId, number> = {
  work_email: 1,
  legal_name: 7,
  business_structure: 9,
  registration_number: 9,
  statement_descriptor: 9,
  monthly_volume: 8,
  payout_schedule: 6,
};

/** Arm colours used by every chart on the site. */
export const ARM_COLOR: Record<ArmKey, string> = {
  control: "#94a3b8",
  inline_help: "#10b981",
  ai_chat: "#d946ef",
};

/**
 * Cumulative series per UTC hour, from Flagsmith's exposures_timeseries and
 * conversions_timeseries (hourly new identities, summed here). Hours with no
 * new identities carry the previous total. Traffic came in waves: smoke + wave 1
 * at 21:00 UTC, one real visitor at 22:00, waves 2 and 3 at 02:00.
 */
export const HOURS = ["21:00", "22:00", "23:00", "00:00", "01:00", "02:00"];
export const ENROLLED_OVER_TIME: Record<ArmKey, number[]> = {
  control: [80, 81, 81, 81, 81, 208],
  inline_help: [76, 76, 76, 76, 76, 215],
  ai_chat: [74, 74, 74, 74, 74, 208],
};
export const CONVERTED_OVER_TIME: Record<ArmKey, number[]> = {
  control: [54, 54, 54, 54, 54, 134],
  inline_help: [48, 48, 48, 48, 48, 157],
  ai_chat: [54, 54, 54, 54, 54, 149],
};

/** Guardrail: validation_error count per enrolled visitor, with Flagsmith's lift and 95% CI (lower is better). */
export const ERRORS = {
  perVisitor: { control: 0.51, inline_help: 0.31, ai_chat: 0.36 } as Record<ArmKey, number>,
  lift: { inline_help: -38.9, ai_chat: -29.3 },
  ci: { inline_help: [-56.8, -20.9], ai_chat: [-49.2, -9.3] } as Record<"inline_help" | "ai_chat", [number, number]>,
  chanceBetter: { inline_help: 99.9, ai_chat: 99.8 },
};

/**
 * Secondary: onboarding_duration_seconds. Flagsmith's Mean is per enrolled
 * visitor (non-finishers count as 0), so more finishers raises it. The
 * per-finisher mean is derived from the same Flagsmith sums / completions.
 */
export const DURATION = {
  sumSeconds: { control: 12510.2, inline_help: 15376.4, ai_chat: 15507.1 } as Record<ArmKey, number>,
  flagsmithLift: { inline_help: 18.9, ai_chat: 24.0 },
};

export const HELP_USED = { control: 0, inline_help: 156, ai_chat: 92 } as Record<ArmKey, number>;
