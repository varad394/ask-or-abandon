"use client";
import flagsmith from "@flagsmith/flagsmith";
import { FlagsmithProvider } from "@flagsmith/flagsmith/react";
import { useEffect, useState, type ReactNode } from "react";
import { getOrCreateVisitorId } from "@/lib/visitor";

export function Providers({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<string | null>(null);
  useEffect(() => setIdentity(getOrCreateVisitorId()), []);

  if (!identity) return <FormSkeleton />;
  return (
    <FlagsmithProvider
      flagsmith={flagsmith}
      options={{
        environmentID: process.env.NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY ?? "",
        identity,
        enableEvents: true, // required for exposures and trackEvent
      }}
    >
      {children}
    </FlagsmithProvider>
  );
}

export function FormSkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl animate-pulse space-y-5 px-4 py-10" aria-busy="true">
      <div className="h-7 w-2/3 rounded bg-slate-200" />
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-1/3 rounded bg-slate-200" />
          <div className="h-10 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
