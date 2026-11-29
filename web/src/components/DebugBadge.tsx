"use client";
import { useEffect, useState } from "react";
import type { Variant } from "@/lib/experiment";
import { getOrCreateVisitorId, resetVisitor } from "@/lib/visitor";

/** Shown only with ?debug=1. Used for the demo video and testing. */
export function DebugBadge(props: { variant: Variant; flagLoaded: boolean; inExperiment: boolean }) {
  const [show, setShow] = useState(false);
  const [id, setId] = useState("");
  useEffect(() => {
    setShow(new URLSearchParams(window.location.search).get("debug") === "1");
    setId(getOrCreateVisitorId());
  }, []);
  if (!show) return null;
  return (
    <div className="fixed left-3 top-3 z-40 rounded-md bg-slate-900/90 px-3 py-2 font-mono text-[11px] leading-5 text-slate-100 shadow">
      <div>identity: {id}</div>
      <div>
        variant: <b className="text-amber-300">{props.variant}</b>
      </div>
      <div>
        flag loaded: {String(props.flagLoaded)} · in experiment: {String(props.inExperiment)}
      </div>
      <button
        type="button"
        className="mt-1 underline"
        onClick={() => {
          resetVisitor();
          window.location.reload();
        }}
      >
        new visitor ↻
      </button>
    </div>
  );
}
