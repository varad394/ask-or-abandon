// Single source of truth for Flagsmith names. These must match the Flagsmith
// flag and metric definitions exactly (case-sensitive). See docs/01-PRODUCT-SPEC.md §4.

export const FLAG_KEY = "onboarding_assist" as const;

export const VARIANTS = ["control", "inline_help", "ai_chat"] as const;
export type Variant = (typeof VARIANTS)[number];

export const EVENTS = {
  validationError: "validation_error",
  helpUsed: "help_used",
  completed: "onboarding_completed",
  duration: "onboarding_duration_seconds",
} as const;

/**
 * Map an SDK flag to a variant. Both SDKs put the variation key in `flag.variant`
 * ("control" for the control bucket). Anything unexpected is treated as control.
 */
export function toVariant(
  flag: { variant?: unknown; value?: unknown } | null | undefined,
): Variant {
  const raw = String(flag?.variant ?? flag?.value ?? "control");
  return raw === "inline_help" || raw === "ai_chat" ? raw : "control";
}
