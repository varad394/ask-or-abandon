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
