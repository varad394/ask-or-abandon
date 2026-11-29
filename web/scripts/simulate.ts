// Simulated traffic for the onboarding_assist experiment.
// Flagsmith assigns each simulated identity a variant (getExperimentFlag records
// the exposure) and receives real events; visitor behaviour comes from
// scripts/behavior-model.ts.
//
// Usage: npm run sim -- --users 200 --wave w1 --seed 1 [--concurrency 8] [--dry]
import { config } from "dotenv";
config({ path: ".env.local" });

import { Flagsmith } from "@flagsmith/nodejs";
import { mkdirSync, writeFileSync } from "node:fs";
import { EVENTS, FLAG_KEY, VARIANTS, toVariant, type Variant } from "../src/lib/experiment";
import { FIELDS, type FieldId } from "../src/lib/fields";
import { MODEL, type Persona } from "./behavior-model";

// ---------- args ----------
function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}
const USERS = Number(arg("users", "30"));
const WAVE = arg("wave", "smoke")!;
const SEED = Number(arg("seed", "7"));
const CONCURRENCY = Number(arg("concurrency", "8"));
const DRY = process.argv.includes("--dry"); // no Flagsmith calls; assigns variants locally

// ---------- seeded RNG (mulberry32) ----------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- session model ----------
interface Session {
  bounced: boolean;
  completed: boolean;
  seconds: number;
  confused: FieldId[];
  helped: FieldId[];
  errors: FieldId[];
  abandonedAt?: FieldId;
}

function pickPersona(r: () => number): Persona {
  let x = r();
  for (const p of MODEL.personas) {
    if ((x -= p.share) <= 0) return p;
  }
  return MODEL.personas[MODEL.personas.length - 1];
}

export function runSession(variant: Variant, persona: Persona, r: () => number): Session {
  const s: Session = { bounced: false, completed: false, seconds: 0, confused: [], helped: [], errors: [] };
  if (r() < MODEL.bounce) {
    s.bounced = true;
    return s;
  }
  const T = MODEL.seconds;
  for (const f of FIELDS) {
    s.seconds += T.fieldBaseMin + r() * (T.fieldBaseMax - T.fieldBaseMin) + f.difficulty * T.perDifficulty;
    if (r() < MODEL.distraction) {
      s.abandonedAt = f.id;
      return s;
    }
    if (r() >= f.difficulty * (1 - persona.expertise)) continue; // not confused

    s.confused.push(f.id);
    s.seconds += T.confused;

    // Help arms: does the visitor use the help, and does it resolve the confusion?
    if (variant !== "control") {
      const h = MODEL.whenConfused[variant];
      if (r() < h.useHelp) {
        s.helped.push(f.id);
        s.seconds += variant === "inline_help" ? T.inlineHelp : T.chatHelp;
        if (r() < h.resolved) continue; // field completed correctly
      }
    }

    // No help, or help did not resolve it.
    const n = MODEL.whenConfused.noHelp;
    if (r() < n.abandon) {
      s.abandonedAt = f.id;
      return s;
    }
    if (r() < n.enterInvalid) {
      s.errors.push(f.id);
      if (r() >= n.fixAfterError) {
        s.abandonedAt = f.id;
        return s;
      }
      s.seconds += T.errorAndFix;
    }
  }
  s.completed = true;
  s.seconds = Math.round(s.seconds * 10) / 10;
  return s;
}

// ---------- tallies ----------
type FieldTally = { reached: number; confused: number; helped: number; errors: number; abandoned: number };
const emptyField = (): FieldTally => ({ reached: 0, confused: 0, helped: 0, errors: 0, abandoned: 0 });
const byVariant = Object.fromEntries(
  VARIANTS.map((v) => [
    v,
    {
      n: 0,
      inExperiment: 0,
      bounced: 0,
      completed: 0,
      errors: 0,
      helpUsed: 0,
      totalSeconds: 0,
      perField: Object.fromEntries(FIELDS.map((f) => [f.id, emptyField()])) as Record<FieldId, FieldTally>,
    },
  ]),
) as Record<Variant, {
  n: number; inExperiment: number; bounced: number; completed: number; errors: number;
  helpUsed: number; totalSeconds: number; perField: Record<FieldId, FieldTally>;
}>;
const rawVariantValues: Record<string, number> = {};

function tally(variant: Variant, s: Session, inExperiment: boolean) {
  const t = byVariant[variant];
  t.n++;
  if (inExperiment) t.inExperiment++;
  if (s.bounced) {
    t.bounced++;
    return;
  }
  if (s.completed) {
    t.completed++;
    t.totalSeconds += s.seconds;
  }
  t.errors += s.errors.length;
  t.helpUsed += s.helped.length;
  for (const f of FIELDS) {
    const pf = t.perField[f.id];
    pf.reached++;
    if (s.confused.includes(f.id)) pf.confused++;
    if (s.helped.includes(f.id)) pf.helped++;
    if (s.errors.includes(f.id)) pf.errors++;
    if (s.abandonedAt === f.id) {
      pf.abandoned++;
      break;
    }
  }
}

// ---------- main ----------
async function main() {
  if (!DRY && !process.env.FLAGSMITH_SERVER_KEY) {
    throw new Error("FLAGSMITH_SERVER_KEY missing in web/.env.local (or pass --dry)");
  }
  const flagsmith = DRY
    ? null
    : new Flagsmith({ environmentKey: process.env.FLAGSMITH_SERVER_KEY!, enableEvents: true });

  const rng = mulberry32(SEED);
  const ids = Array.from({ length: USERS }, (_, i) => `sim-${WAVE}-${String(i).padStart(4, "0")}`);
  // Pre-draw a per-visitor seed so results don't depend on request timing.
  const seeds = ids.map(() => Math.floor(rng() * 2 ** 32));
  let failures = 0;

  async function visit(i: number) {
    const id = ids[i];
    const r = mulberry32(seeds[i]);
    let variant: Variant;
    let inExperiment = false;
    if (flagsmith) {
      const flag = await flagsmith.getExperimentFlag(FLAG_KEY, id); // records the exposure
      const raw = String((flag as { variant?: string }).variant ?? flag.value ?? "none");
      rawVariantValues[raw] = (rawVariantValues[raw] ?? 0) + 1;
      variant = toVariant(flag as { variant?: string; value?: unknown });
      inExperiment = !!(flag as { experiment?: { inExperiment: boolean } }).experiment?.inExperiment;
    } else {
      variant = VARIANTS[Math.floor(r() * 3)];
    }
    const s = runSession(variant, pickPersona(r), r);
    tally(variant, s, inExperiment);
    if (!flagsmith) return;
    for (const field of s.errors) flagsmith.trackEvent(EVENTS.validationError, { identifier: id, metadata: { field } });
    for (const field of s.helped) {
      flagsmith.trackEvent(EVENTS.helpUsed, {
        identifier: id,
        metadata: { field, surface: variant === "ai_chat" ? "chat" : "inline" },
      });
    }
    if (s.completed) {
      flagsmith.trackEvent(EVENTS.completed, { identifier: id });
      flagsmith.trackEvent(EVENTS.duration, { identifier: id, value: s.seconds });
    }
  }

  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, USERS) }, async () => {
      while (next < USERS) {
        const i = next++;
        try {
          await visit(i);
        } catch (err) {
          failures++;
          console.error(`visit ${ids[i]} failed:`, (err as Error).message);
        }
      }
    }),
  );
  if (flagsmith) await flagsmith.close(); // flush buffered events before exit

  const rows = VARIANTS.map((v) => {
    const t = byVariant[v];
    return {
      variant: v,
      visitors: t.n,
      inExperiment: t.inExperiment,
      "completed %": t.n ? +((100 * t.completed) / t.n).toFixed(1) : 0,
      "errors/visitor": t.n ? +(t.errors / t.n).toFixed(2) : 0,
      "help/visitor": t.n ? +(t.helpUsed / t.n).toFixed(2) : 0,
      "avg seconds": t.completed ? +(t.totalSeconds / t.completed).toFixed(1) : 0,
    };
  });
  console.table(rows);
  if (!DRY) console.log("raw variant values from Flagsmith:", rawVariantValues);
  if (failures) console.warn(`${failures} visits failed`);

  mkdirSync("sim-output", { recursive: true });
  const out = `sim-output/${WAVE}${DRY ? "-dry" : ""}.json`;
  writeFileSync(
    out,
    JSON.stringify(
      { wave: WAVE, seed: SEED, users: USERS, dry: DRY, failures, ranAt: new Date().toISOString(), model: MODEL, summary: rows, rawVariantValues, byVariant },
      null,
      2,
    ),
  );
  console.log(`wrote ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
