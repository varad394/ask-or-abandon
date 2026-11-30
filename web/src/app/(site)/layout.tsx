import type { ReactNode } from "react";
import { SiteFooter, SiteNav } from "@/components/site/SiteNav";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}
