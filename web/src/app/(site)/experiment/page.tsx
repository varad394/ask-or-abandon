import Link from "next/link";
import { REPO } from "@/lib/results";

const METRICS = [
  ["Onboarding completion", "onboarding_completed", "Occurrence, higher is better", "Primary"],
  ["Validation errors", "validation_error", "Count, lower is better", "Guardrail"],
  ["Time to complete (s)", "onboarding_duration_seconds", "Mean, lower is better", "Secondary"],
  ["Help used", "help_used", "Count, informational", "Diagnostic"],
];

export default function ExperimentPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 text-slate-800">
      <h1 className="text-2xl font-semibold text-slate-900">About this experiment</h1>
      <p className="mt-2 text-slate-600">
        Ask or Abandon is an A/B test run with Flagsmith Experimentation. It asks whether AI help
        on confusing onboarding fields gets more people to finish, and which kind of help works
        better.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Hypothesis</h2>
      <p className="mt-2">
        Showing contextual help on jargon-heavy onboarding fields will increase onboarding
        completion compared with the plain form. Inline ⓘ help will beat a floating AI chat,
        because it is visible at the moment of confusion and needs no typing.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Variants</h2>
      <p className="mt-2">
        One multivariate flag, <code>onboarding_assist</code>, assigns each visitor (by an
        anonymous, stable identity) to one of three versions. 100% of visitors enter the
        experiment, split 34% / 33% / 33%.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>
          <b>control</b>: the plain 7-field form.
        </li>
        <li>
          <b>inline_help</b>: an ⓘ button on every field with an explanation, an example, the
          common mistake, and an AI &ldquo;Explain for my business&rdquo; button.
        </li>
        <li>
          <b>ai_chat</b>: a floating Setup Assistant (Claude) that knows which field you&apos;re on.
        </li>
      </ul>
      <p className="mt-2 text-sm text-slate-600">
        Fields, copy and validation are identical in every arm; only the help surface differs.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Metrics</h2>
      <table className="mt-2 w-full text-left text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="py-1 pr-3 font-medium">Metric</th>
            <th className="py-1 pr-3 font-medium">Event</th>
            <th className="py-1 pr-3 font-medium">Aggregation</th>
            <th className="py-1 font-medium">Role</th>
          </tr>
        </thead>
        <tbody>
          {METRICS.map(([name, event, agg, role]) => (
            <tr key={event} className="border-t border-slate-100">
              <td className="py-1.5 pr-3">{name}</td>
              <td className="py-1.5 pr-3">
                <code>{event}</code>
              </td>
              <td className="py-1.5 pr-3">{agg}</td>
              <td className="py-1.5">{role}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-8 text-lg font-semibold">Decision rule</h2>
      <p className="mt-2">
        A variant ships if Flagsmith gives it at least a 95% chance to beat control on completion
        and validation errors don&apos;t increase. Otherwise the result is inconclusive and the
        experiment keeps running.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Where the traffic comes from</h2>
      <p className="mt-2">
        Real visitors to this page, plus simulated visitors sent through the Flagsmith Node SDK.
        For simulated visitors, Flagsmith assigns the variant and receives real events, but how
        they behave comes from a documented model (personas, field difficulty, and how often help
        is noticed and resolves confusion). Simulated results reflect those assumptions; the model
        is in <code>web/scripts/behavior-model.ts</code>.
      </p>

      <p className="mt-10 flex gap-4 text-sm">
        <Link href="/try" className="text-indigo-600 underline">
          Try the form
        </Link>
        <Link href="/#results" className="text-indigo-600 underline">
          See the results
        </Link>
        <a href={REPO} className="text-indigo-600 underline">
          Source and results on GitHub
        </a>
      </p>
    </main>
  );
}
