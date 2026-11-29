"use client";
// Event tracking via the Flagsmith JS SDK (@flagsmith/flagsmith >= 12.4).
// Verified against the installed types: trackEvent(event, { value?, metadata? }),
// flushEvents(): Promise<void>. Events are batched and sent every ~10 s.
import { useFlagsmith } from "@flagsmith/flagsmith/react";
import { useEffect, useMemo, useRef } from "react";
import { EVENTS } from "./experiment";
import type { FieldId } from "./fields";

export type HelpSurface = "inline" | "chat";

export function useTracker() {
  const flagsmith = useFlagsmith();
  const helped = useRef(new Set<FieldId>());

  useEffect(() => {
    const flush = () => void flagsmith.flushEvents();
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [flagsmith]);

  return useMemo(
    () => ({
      validationError(field: FieldId) {
        flagsmith.trackEvent(EVENTS.validationError, { metadata: { field } });
      },
      /** Fires once per field per session. */
      helpUsed(field: FieldId, surface: HelpSurface) {
        if (helped.current.has(field)) return;
        helped.current.add(field);
        flagsmith.trackEvent(EVENTS.helpUsed, { metadata: { field, surface } });
      },
      async completed(durationSeconds: number) {
        flagsmith.trackEvent(EVENTS.completed);
        flagsmith.trackEvent(EVENTS.duration, { value: durationSeconds });
        await flagsmith.flushEvents();
      },
      flush: () => flagsmith.flushEvents(),
    }),
    [flagsmith],
  );
}
