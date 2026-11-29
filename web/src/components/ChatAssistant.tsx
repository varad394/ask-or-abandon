"use client";
import { useEffect, useRef, useState } from "react";
import { streamAssist, type ChatTurn } from "@/lib/assistClient";
import { FIELD_BY_ID } from "@/lib/fields";
import { aiContextFor, useFormCtx } from "./FormContext";

const MAX_INPUT = 300;

/** Floating Setup Assistant shown only in the ai_chat arm. Never opens by itself. */
export function ChatAssistant() {
  const { activeField, values, helpUsed } = useFormCtx();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const field = activeField ? FIELD_BY_ID[activeField] : null;

  useEffect(() => {
    if (open) inputRef.current?.focus();
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [turns]);

  async function ask(question: string) {
    const q = question.trim().slice(0, MAX_INPUT);
    if (!q || busy) return;
    if (activeField) helpUsed(activeField, "chat");
    const history: ChatTurn[] = [...turns, { role: "user", content: q }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      await streamAssist(
        {
          mode: "chat",
          fieldId: activeField,
          context: aiContextFor(activeField, values),
          messages: history.slice(-6),
        },
        (t) =>
          setTurns((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, content: last.content + t };
            return next;
          }),
      );
    } catch {
      setTurns((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: "The assistant is unavailable right now. Check the field's placeholder for the format.",
        };
        return next;
      });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-30 rounded-full bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
      >
        💬 Questions? Ask the Setup Assistant
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Setup Assistant"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[70vh] flex-col border-t border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[32rem] sm:w-96 sm:rounded-xl sm:border"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Setup Assistant</div>
          <div className="mt-0.5 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
            {field ? `Helping with: ${field.label}` : "Pick a field and ask"}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close assistant"
          className="rounded p-1 text-slate-500 hover:bg-slate-100"
        >
          ✕
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
        {turns.length === 0 && (
          <p className="text-slate-500">
            Ask anything about the form. I can see which field you&apos;re on.
          </p>
        )}
        {turns.map((t, i) => (
          <div
            key={i}
            className={
              t.role === "user"
                ? "ml-8 rounded-lg bg-indigo-600 px-3 py-2 text-white"
                : "mr-8 whitespace-pre-wrap rounded-lg bg-slate-100 px-3 py-2 text-slate-800"
            }
          >
            {t.content || (busy && i === turns.length - 1 ? "…" : "")}
          </div>
        ))}
      </div>

      {field && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {field.quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => ask(q)}
              className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex gap-2 border-t border-slate-100 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <input
          ref={inputRef}
          value={input}
          maxLength={MAX_INPUT}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a question…"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
