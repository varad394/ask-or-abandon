"use client";
import { useEffect, useRef, useState } from "react";
import { streamAssist } from "@/lib/assistClient";
import type { FieldDef } from "@/lib/fields";
import { aiContextFor, useFormCtx } from "./FormContext";

/** The ⓘ button + popover shown only in the inline_help arm. */
export function InlineHelp({ field }: { field: FieldDef }) {
  const { values, helpUsed } = useFormCtx();
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState("");
  const [loading, setLoading] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  function toggle() {
    if (!open) helpUsed(field.id, "inline");
    setOpen((o) => !o);
  }

  async function explain() {
    setAi("");
    setLoading(true);
    try {
      await streamAssist(
        { mode: "explain", fieldId: field.id, context: aiContextFor(field.id, values) },
        (t) => setAi((prev) => prev + t),
      );
    } catch {
      setAi("The assistant is unavailable right now. The tips above still apply.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <span ref={wrap} className="relative inline-block align-middle">
      <button
        type="button"
        onClick={toggle}
        aria-label={`What is ${field.label}?`}
        aria-expanded={open}
        className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-indigo-300 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        i
      </button>
      {open && (
        <span
          role="dialog"
          aria-label={`${field.label} help`}
          className="absolute left-0 top-7 z-20 block w-80 max-w-[85vw] rounded-lg border border-slate-200 bg-white p-4 text-left text-sm font-normal text-slate-700 shadow-lg"
        >
          <span className="block">{field.help.short}</span>
          <span className="mt-2 block">
            <span className="font-medium text-slate-900">Example: </span>
            <code className="rounded bg-slate-100 px-1">{field.help.example}</code>
          </span>
          <span className="mt-2 block">
            <span className="font-medium text-amber-700">Common mistake: </span>
            {field.help.mistake}
          </span>
          <button
            type="button"
            onClick={explain}
            disabled={loading}
            className="mt-3 rounded-md bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
          >
            {loading ? "Thinking…" : "✨ Explain for my business"}
          </button>
          {ai && (
            <span className="mt-2 block whitespace-pre-wrap rounded-md bg-indigo-50/60 p-2 text-slate-800">
              {ai}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
