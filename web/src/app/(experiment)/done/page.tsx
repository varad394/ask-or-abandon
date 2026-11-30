"use client";
import Link from "next/link";
import { useFlagsmith } from "@flagsmith/flagsmith/react";
import { resetVisitor } from "@/lib/visitor";

export default function Done() {
  const flagsmith = useFlagsmith();
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <div className="text-5xl">🎉</div>
      <h1 className="mt-4 text-2xl font-semibold">You&apos;re all set</h1>
      <p className="mt-2 text-slate-600">
        Thanks for helping test this form. Your answers were not stored.
      </p>
      <button
        type="button"
        className="mt-8 rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
        onClick={async () => {
          await flagsmith.flushEvents();
          resetVisitor();
          window.location.assign("/try");
        }}
      >
        Start over as a new visitor
      </button>
      <p className="mt-6 text-sm">
        <Link href="/" className="text-indigo-600 underline">
          What was this experiment about?
        </Link>
      </p>
    </main>
  );
}
