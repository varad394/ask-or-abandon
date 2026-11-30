import type { ReactNode } from "react";
import { DemoBanner } from "@/components/DemoBanner";
import { Providers } from "../providers";

// The live experiment: only these routes load Flagsmith, so reading the
// landing page never creates an identity or an exposure.
export default function ExperimentLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoBanner />
      <Providers>{children}</Providers>
    </>
  );
}
