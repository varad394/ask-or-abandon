"use client";
import { useExperiment } from "@flagsmith/flagsmith/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FormSkeleton } from "@/app/providers";
import { FLAG_KEY, toVariant, type Variant } from "@/lib/experiment";
import { FIELDS, type FieldDef, type FieldId } from "@/lib/fields";
import { useTracker } from "@/lib/track";
import { normalizeField, validateField } from "@/lib/validate";
import { ChatAssistant } from "./ChatAssistant";
import { DebugBadge } from "./DebugBadge";
import { FormContext, type FormCtx } from "./FormContext";
import { InlineHelp } from "./InlineHelp";

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.id, ""])) as Record<FieldId, string>;

export function OnboardingForm() {
  // Records the $flag_exposure event when the identity is enrolled in the experiment.
  const flag = useExperiment(FLAG_KEY);
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, []);

  if (!flag && !timedOut) return <FormSkeleton />; // never flash control before the variant
  const variant: Variant = flag ? toVariant(flag) : "control";
  return (
    <>
      <FormBody variant={variant} />
      <DebugBadge variant={variant} flagLoaded={!!flag} inExperiment={!!flag?.experiment?.inExperiment} />
    </>
  );
}

function FormBody({ variant }: { variant: Variant }) {
  const router = useRouter();
  const tracker = useTracker();
  const [values, setValues] = useState<Record<FieldId, string>>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldId, string>>>({});
  const [activeField, setActiveField] = useState<FieldId | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef<number | null>(null);

  const ctx: FormCtx = useMemo(
    () => ({ activeField, values, helpUsed: tracker.helpUsed }),
    [activeField, values, tracker],
  );

  const complete = FIELDS.filter((f) => !validateField(f.id, values[f.id])).length;

  /** Show (or clear) an error; fire validation_error only when an error newly appears. */
  function check(id: FieldId, value: string): boolean {
    const err = validateField(id, value);
    // Side effect outside the state updater (updaters can run twice in StrictMode).
    if (err && errors[id] !== err) tracker.validationError(id);
    setErrors((prev) => ({ ...prev, [id]: err ?? undefined }));
    return !err;
  }

  function onFocus(id: FieldId) {
    if (startedAt.current === null) startedAt.current = Date.now();
    setActiveField(id);
  }

  function onChange(id: FieldId, value: string) {
    setValues((v) => ({ ...v, [id]: value }));
    if (errors[id] && !validateField(id, value)) setErrors((e) => ({ ...e, [id]: undefined }));
  }

  function onBlur(id: FieldId) {
    const v = normalizeField(id, values[id]);
    if (v !== values[id]) setValues((prev) => ({ ...prev, [id]: v }));
    if (v.trim()) check(id, v);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    let ok = true;
    for (const f of FIELDS) ok = check(f.id, normalizeField(f.id, values[f.id])) && ok;
    if (!ok) return;
    setSubmitting(true);
    const seconds = Math.round(((Date.now() - (startedAt.current ?? Date.now())) / 1000) * 10) / 10;
    await tracker.completed(seconds);
    router.push("/done");
  }

  return (
    <FormContext.Provider value={ctx}>
      <main className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
        <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">Acme Pay</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Set up your merchant account</h1>
        <p className="mt-1 text-sm text-slate-500">
          {complete} of {FIELDS.length} complete
        </p>
        <div className="mt-2 h-1.5 rounded-full bg-slate-100">
          <div
            className="h-1.5 rounded-full bg-indigo-500 transition-all"
            style={{ width: `${(complete / FIELDS.length) * 100}%` }}
          />
        </div>

        <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
          {FIELDS.map((f) => (
            <FieldRow
              key={f.id}
              field={f}
              value={values[f.id]}
              error={errors[f.id]}
              showInlineHelp={variant === "inline_help"}
              onFocus={() => onFocus(f.id)}
              onChange={(v) => onChange(f.id, v)}
              onBlur={() => onBlur(f.id)}
            />
          ))}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      </main>
      {variant === "ai_chat" && <ChatAssistant />}
    </FormContext.Provider>
  );
}

function FieldRow(props: {
  field: FieldDef;
  value: string;
  error?: string;
  showInlineHelp: boolean;
  onFocus: () => void;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  const { field, value, error } = props;
  const id = `f-${field.id}`;
  const base =
    "mt-1.5 block w-full rounded-md border px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 " +
    (error ? "border-red-400 focus:ring-red-300" : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200");
  const common = {
    id,
    name: field.id,
    value,
    onFocus: props.onFocus,
    onBlur: props.onBlur,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-err` : undefined,
    className: base,
  };

  return (
    <div>
      <div className="flex items-center">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {field.label}
        </label>
        {props.showInlineHelp && <InlineHelp field={field} />}
      </div>
      {field.type === "select" ? (
        <select {...common} onChange={(e) => props.onChange(e.target.value)}>
          <option value="">Select…</option>
          {field.options!.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={field.type === "number" ? "text" : field.type}
          inputMode={field.type === "number" ? "numeric" : undefined}
          placeholder={field.placeholder}
          autoComplete="off"
          onChange={(e) => props.onChange(e.target.value)}
        />
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
