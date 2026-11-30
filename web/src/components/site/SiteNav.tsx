import Link from "next/link";
import { REPO } from "@/lib/results";

const LINKS = [
  ["Why", "/#why"],
  ["Experiment", "/#experiment"],
  ["How it works", "/#how"],
  ["Architecture", "/#architecture"],
  ["Results", "/#results"],
  ["Resources", "/#resources"],
] as const;

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-[11px] font-bold text-white shadow-sm">
        A/B
      </span>
      Ask or Abandon
    </Link>
  );
}

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <ul className="hidden items-center gap-1 text-sm text-slate-600 lg:flex">
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="rounded-md px-3 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a
            href={REPO}
            className="hidden rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
          >
            GitHub
          </a>
          <Link
            href="/try"
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
          >
            Try the form →
          </Link>
          <details className="group relative lg:hidden">
            <summary
              className="grid h-9 w-9 cursor-pointer list-none place-items-center rounded-lg text-slate-700 hover:bg-slate-100 [&::-webkit-details-marker]:hidden"
              aria-label="Menu"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <ul className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-sm shadow-xl">
              {LINKS.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href={REPO} className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                  GitHub
                </a>
              </li>
            </ul>
          </details>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
        </div>
        <p>
          Built for the WeMakeDevs × Flagsmith hackathon · Track 1: Test Something Real. Acme Pay is
          fictional.
        </p>
        <div className="flex gap-4">
          <Link href="/experiment" className="hover:text-slate-900">
            Write-up
          </Link>
          <a href={REPO} className="hover:text-slate-900">
            Source
          </a>
        </div>
      </div>
    </footer>
  );
}
