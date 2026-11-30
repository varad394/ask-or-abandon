import Link from "next/link";

export function DemoBanner() {
  return (
    <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
      <b>Demo only.</b> Acme Pay is fictional. Use made-up values; nothing you type is stored.{" "}
      <Link href="/" className="underline">
        About this experiment
      </Link>
    </div>
  );
}
