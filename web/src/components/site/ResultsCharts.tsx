/**
 * Result charts in the style of the Flagsmith results screen: credible-interval
 * plot, results table, conversions and enrolment over time. Server components;
 * they animate when their <Reveal> wrapper is shown (see globals.css).
 */
import { ARM_COLOR, ARMS, HOURS, type ArmKey } from "@/lib/results";

const MONO = "var(--font-geist-mono), monospace";
const fmtPct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;

/* ------------------------------------------------------------------ */
/* Credible-interval ("forest") plot                                   */
/* ------------------------------------------------------------------ */

export interface CiRow {
  key: ArmKey;
  lift: number | null; // null = baseline
  ci?: [number, number];
}

interface CiPlotProps {
  rows: CiRow[];
  domain: [number, number];
  ticks: number[];
  better: "higher" | "lower";
  id: string;
}

/** Renders a narrow version on phones and a wide one from `sm` up, so text stays readable without scrolling. */
export function CiPlot(props: CiPlotProps) {
  return (
    <>
      <div className="sm:hidden">
        <CiPlotSvg {...props} id={`${props.id}-m`} W={380} />
      </div>
      <div className="hidden sm:block">
        <CiPlotSvg {...props} W={560} />
      </div>
    </>
  );
}

function CiPlotSvg(props: CiPlotProps & { W: number }) {
  const W = props.W;
  const L = 108; // label gutter
  const R = 24;
  const top = 34;
  const rowH = 46;
  const H = top + props.rows.length * rowH + 26;
  const [d0, d1] = props.domain;
  const x = (v: number) => L + ((v - d0) / (d1 - d0)) * (W - L - R);
  const betterSide = props.better === "higher" ? [x(0), W - R] : [L, x(0)];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={`${props.id}-t`}>
      <title id={`${props.id}-t`}>{`Lift versus control with 95% credible intervals. ${props.rows
        .filter((r) => r.lift !== null)
        .map((r) => `${r.key} ${fmtPct(r.lift!)}, interval ${r.ci![0]}% to ${r.ci![1]}%`)
        .join("; ")}`}</title>
      {/* "better" shading */}
      <rect x={betterSide[0]} y={top - 10} width={betterSide[1] - betterSide[0]} height={H - top - 12} fill="#ecfdf5" />
      <text x={props.better === "higher" ? W - R - 4 : L + 4} y={H - 6} fontSize="12" textAnchor={props.better === "higher" ? "end" : "start"} fill="#059669">
        {props.better === "higher" ? "higher is better →" : "← lower is better"}
      </text>
      {/* grid + ticks */}
      {props.ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={top - 10} y2={H - 22} stroke={t === 0 ? "#64748b" : "#e2e8f0"} strokeWidth={t === 0 ? 1.25 : 1} strokeDasharray={t === 0 ? undefined : "3 4"} />
          <text x={x(t)} y={top - 16} fontSize="12" textAnchor="middle" fill="#64748b">
            {t > 0 ? "+" : ""}
            {t}%
          </text>
        </g>
      ))}
      {props.rows.map((r, i) => {
        const cy = top + i * rowH + rowH / 2;
        const c = ARM_COLOR[r.key];
        return (
          <g key={r.key}>
            <circle cx={14} cy={cy} r="4.5" fill={c} />
            <text x={24} y={cy + 4} fontSize="13" fontFamily={MONO} fill="#0f172a">
              {r.key}
            </text>
            {r.lift === null ? (
              <text x={x(0) + 8} y={cy + 4} fontSize="12.5" fill="#64748b">
                baseline
              </text>
            ) : (
              <>
                <rect
                  className="grow-x"
                  style={{ ["--d" as string]: `${0.2 + i * 0.15}s` }}
                  x={x(r.ci![0])}
                  y={cy - 5}
                  width={x(r.ci![1]) - x(r.ci![0])}
                  height="10"
                  rx="5"
                  fill={c}
                  fillOpacity="0.28"
                />
                <circle className="fade-in" style={{ ["--d" as string]: `${0.7 + i * 0.15}s` }} cx={x(r.lift)} cy={cy} r="6.5" fill="#fff" stroke={c} strokeWidth="3" />
                <text className="fade-in" style={{ ["--d" as string]: `${0.8 + i * 0.15}s` }} x={x(r.lift)} y={cy - 12} fontSize="12.5" fontWeight="700" textAnchor="middle" fill="#0f172a">
                  {fmtPct(r.lift)}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Cumulative line chart over time                                     */
/* ------------------------------------------------------------------ */

interface OverTimeProps {
  series: Record<ArmKey, number[]>;
  yMax: number;
  yTicks: number[];
  id: string;
  title: string;
  annotations?: { at: number; label: string }[];
}

export function OverTimeChart(props: OverTimeProps) {
  return (
    <>
      <div className="sm:hidden">
        <OverTimeSvg {...props} id={`${props.id}-m`} W={380} />
      </div>
      <div className="hidden sm:block">
        <OverTimeSvg {...props} W={560} />
      </div>
    </>
  );
}

function OverTimeSvg(props: OverTimeProps & { W: number }) {
  const W = props.W;
  const H = 260;
  const L = 40;
  const R = 70;
  const T = 24;
  const B = 34;
  const n = HOURS.length;
  const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / props.yMax) * (H - T - B);
  const keys: ArmKey[] = ["control", "ai_chat", "inline_help"];
  // End labels: sort by height and keep at least 13px apart so equal totals don't overlap.
  const labelY: Partial<Record<ArmKey, number>> = {};
  [...keys]
    .sort((p, q) => y(props.series[p][n - 1]) - y(props.series[q][n - 1]))
    .forEach((k, i, arr) => {
      const want = y(props.series[k][n - 1]) + 4;
      const prev = i ? labelY[arr[i - 1]]! : -Infinity;
      labelY[k] = Math.max(want, prev + 13);
    });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={`${props.id}-t`}>
      <title id={`${props.id}-t`}>{`${props.title}: ${keys.map((k) => `${k} ${props.series[k][n - 1]}`).join(", ")} by ${HOURS[n - 1]} UTC.`}</title>
      {props.yTicks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#cbd5e1" : "#eef2f7"} />
          <text x={L - 8} y={y(t) + 3.5} fontSize="12" textAnchor="end" fill="#94a3b8">
            {t}
          </text>
        </g>
      ))}
      {HOURS.map((h, i) => (W < 450 && i % 2 === 1 && i !== n - 1 ? null :
        <text key={h} x={x(i)} y={H - 12} fontSize="12" textAnchor="middle" fill="#94a3b8">
          {h}
        </text>
      ))}
      {props.annotations?.map((a) => (
        <g key={a.label}>
          <line x1={x(a.at)} x2={x(a.at)} y1={T - 6} y2={H - B} stroke="#c7d2fe" strokeDasharray="3 4" />
          <text x={x(a.at) + (a.at === n - 1 ? -6 : 6)} y={T - 9} fontSize="12" textAnchor={a.at === n - 1 ? "end" : "start"} fill="#6366f1">
            {a.label}
          </text>
        </g>
      ))}
      {keys.map((k, ki) => {
        const pts = props.series[k];
        const d = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
        const last = pts[n - 1];
        return (
          <g key={k}>
            <path className="draw-line" style={{ ["--d" as string]: `${0.2 + ki * 0.2}s` }} d={d} pathLength={1} fill="none" stroke={ARM_COLOR[k]} strokeWidth={k === "inline_help" ? 3 : 2.25} strokeLinejoin="round" />
            {pts.map((v, i) => (
              <circle key={i} className="fade-in" style={{ ["--d" as string]: `${0.4 + i * 0.15}s` }} cx={x(i)} cy={y(v)} r="3" fill="#fff" stroke={ARM_COLOR[k]} strokeWidth="2" />
            ))}
            <text className="fade-in" style={{ ["--d" as string]: "1.6s" }} x={x(n - 1) + 10} y={labelY[k]} fontSize="12.5" fontWeight="700" fill={ARM_COLOR[k]}>
              {last}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Results table (Flagsmith's analysis table)                          */
/* ------------------------------------------------------------------ */

export function ResultsTable() {
  // Delta axis for the inline mini-plots.
  const d0 = -10;
  const d1 = 30;
  const pos = (v: number) => `${((v - d0) / (d1 - d0)) * 100}%`;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm sm:min-w-[640px]">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-3 py-3 font-medium sm:px-5">Variant</th>
            <th className="hidden px-3 py-3 font-medium sm:table-cell sm:px-5">Exposures</th>
            <th className="px-3 py-3 font-medium sm:px-5">Completion</th>
            <th className="px-3 py-3 font-medium sm:px-5">Win probability</th>
            <th className="hidden px-3 py-3 font-medium sm:table-cell sm:px-5">Delta</th>
            <th className="hidden px-3 py-3 font-medium sm:table-cell sm:px-5">95% credible interval</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {ARMS.map((a, i) => {
            const win = a.key === "control" ? null : a.chanceToBeatControl!;
            return (
              <tr key={a.key} className={a.key === "inline_help" ? "bg-emerald-50/50" : undefined}>
                <td className="px-3 py-3.5 sm:px-5">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: ARM_COLOR[a.key] }} />
                    <code className="font-semibold text-slate-900">{a.key}</code>
                    {a.key === "inline_help" && (
                      <span className="hidden rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white sm:inline">winner</span>
                    )}
                  </span>
                </td>
                <td className="hidden px-3 py-3.5 sm:px-5 tabular-nums text-slate-700 sm:table-cell">{a.enrolled}</td>
                <td className="px-3 py-3.5 sm:px-5 tabular-nums font-semibold text-slate-900">{a.completionPct.toFixed(1)}%</td>
                <td className="px-3 py-3.5 sm:px-5">
                  {win === null ? (
                    <span className="text-xs text-slate-400">&lt; 1%</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="relative h-2 w-12 rounded-full bg-slate-100 sm:w-20">
                        <span
                          className="bar-h absolute inset-y-0 left-0 rounded-full"
                          style={{ ["--v" as string]: `${win}%`, ["--d" as string]: `${0.2 + i * 0.15}s`, background: win >= 95 ? "#10b981" : "#94a3b8" }}
                        />
                      </span>
                      <span className={"tabular-nums font-semibold " + (win >= 95 ? "text-emerald-600" : "text-slate-600")}>{win}%</span>
                    </span>
                  )}
                </td>
                <td className="hidden px-3 py-3.5 sm:px-5 sm:table-cell">
                  {a.lift === undefined ? (
                    <span className="text-xs text-slate-400">baseline</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="relative h-2 w-24 rounded-full bg-slate-100">
                        <span className="absolute inset-y-[-3px] w-px bg-slate-400" style={{ left: pos(0) }} />
                        <span
                          className="absolute inset-y-0 rounded-full"
                          style={{ left: pos(a.ci![0]), width: `calc(${pos(a.ci![1])} - ${pos(a.ci![0])})`, background: ARM_COLOR[a.key], opacity: 0.35 }}
                        />
                        <span className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white" style={{ left: pos(a.lift), borderColor: ARM_COLOR[a.key] }} />
                      </span>
                      <span className="tabular-nums font-semibold text-emerald-600">{fmtPct(a.lift)}</span>
                    </span>
                  )}
                </td>
                <td className="hidden px-3 py-3.5 sm:px-5 tabular-nums text-slate-600 sm:table-cell">
                  {a.ci ? `[${a.ci[0]}%, +${a.ci[1]}%]` : <span className="text-xs text-slate-400">baseline</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Small legend chip row used under charts. */
export function ArmLegend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
      {(["control", "inline_help", "ai_chat"] as ArmKey[]).map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: ARM_COLOR[k] }} />
          <code>{k}</code>
        </span>
      ))}
    </div>
  );
}
