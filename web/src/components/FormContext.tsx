"use client";
import { createContext, useContext } from "react";
import type { AssistContext } from "@/lib/assistClient";
import { FIELD_BY_ID, type FieldId } from "@/lib/fields";
import type { HelpSurface } from "@/lib/track";

export interface FormCtx {
  activeField: FieldId | null;
  values: Record<FieldId, string>;
  helpUsed: (field: FieldId, surface: HelpSurface) => void;
}

export const FormContext = createContext<FormCtx | null>(null);

export function useFormCtx(): FormCtx {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("useFormCtx outside FormContext");
  return ctx;
}

/** Build the AI context for a field. Never includes email or registration number. */
export function aiContextFor(field: FieldId | null, values: Record<FieldId, string>): AssistContext {
  const ctx: AssistContext = {};
  if (values.business_structure) ctx.businessStructure = values.business_structure;
  if (field && FIELD_BY_ID[field].aiValueAllowed && values[field]) {
    ctx.value = values[field].slice(0, 120);
  }
  return ctx;
}
