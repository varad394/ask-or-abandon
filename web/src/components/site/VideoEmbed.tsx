"use client";
import { useState } from "react";
import { YOUTUBE_ID } from "@/lib/results";

/** Click-to-play YouTube embed: no YouTube scripts or cookies load until the visitor presses play. */
export function VideoEmbed() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-2xl shadow-indigo-950/30 ring-1 ring-slate-900/10">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0&modestbranding=1`}
          title="Ask or Abandon: 2-minute demo"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400"
          aria-label="Play the 2-minute demo video"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, no optimisation needed */}
          <img
            src={`https://i.ytimg.com/vi/${YOUTUBE_ID}/hqdefault.jpg`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow-xl transition group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-indigo-600" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
          <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
            <span>
              <span className="block text-sm font-semibold">Watch the demo</span>
              <span className="block text-xs text-slate-300">
                The problem, the workflow, the live app and the Flagsmith results
              </span>
            </span>
            <span className="shrink-0 rounded-md bg-black/60 px-2 py-0.5 font-mono text-xs">2:34</span>
          </span>
        </button>
      )}
    </div>
  );
}
