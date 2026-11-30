/**
 * Animated flowchart: visitor → flag → three variants → events → warehouse →
 * Bayesian results → decision rule → ship the winner with the same flag.
 * Pure SVG; the moving dashes and packets are CSS/SMIL and switch off under
 * prefers-reduced-motion (globals.css).
 */

const P = {
  toFlag: "M180 120 L250 120",
  toControl: "M470 104 C515 104 515 40 560 40",
  toInline: "M470 120 L560 120",
  toChat: "M470 136 C515 136 515 200 560 200",
  controlOut: "M760 40 C805 40 805 96 850 96",
  inlineOut: "M760 120 L850 120",
  chatOut: "M760 200 C805 200 805 144 850 144",
  toWarehouse: "M975 222 C975 290 990 290 990 352",
  toResults: "M880 402 L812 402",
  toDecision: "M588 402 L552 402",
  toShip: "M308 402 L232 402",
  loop: "M125 350 C125 262 360 268 360 178",
};

const PACKETS: { path: string; color: string; dur: number; begin: number }[] = [
  { path: `M100 120 L470 120 L560 120 L760 120 L850 120`, color: "#a5b4fc", dur: 3.2, begin: 0 },
  { path: `M100 120 L470 104 C515 104 515 40 560 40 L760 40 C805 40 805 96 850 96`, color: "#94a3b8", dur: 3.6, begin: 1.1 },
  { path: `M100 120 L470 136 C515 136 515 200 560 200 L760 200 C805 200 805 144 850 144`, color: "#f472b6", dur: 3.6, begin: 2.2 },
  { path: `M975 222 C975 290 990 290 990 352 L990 402 L880 402 L812 402 L588 402 L552 402 L308 402 L232 402`, color: "#fbbf24", dur: 4.5, begin: 0.6 },
];

function Box(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
  fill?: string;
  title: string;
  titleColor?: string;
  sub?: string[];
  mono?: boolean;
}) {
  const cx = props.x + props.w / 2;
  const lines = props.sub ?? [];
  const top = props.y + props.h / 2 - (lines.length * 18) / 2 + 4;
  return (
    <g>
      <rect x={props.x} y={props.y} width={props.w} height={props.h} rx="14" fill={props.fill ?? "#0f172a"} stroke={props.stroke} strokeWidth="1.5" />
      <text x={cx} y={top} textAnchor="middle" fontSize="16" fontWeight="700" fill={props.titleColor ?? "#f1f5f9"} fontFamily={props.mono ? "var(--font-geist-mono), monospace" : undefined}>
        {props.title}
      </text>
      {lines.map((l, i) => (
        <text key={l} x={cx} y={top + 21 + i * 18} textAnchor="middle" fontSize="12.5" fill="#94a3b8">
          {l}
        </text>
      ))}
    </g>
  );
}

export function FlowDiagram() {
  return (
    <svg viewBox="0 0 1120 500" className="h-auto w-full" role="img" aria-labelledby="flow-title flow-desc">
      <title id="flow-title">Experiment workflow</title>
      <desc id="flow-desc">
        A visitor gets an anonymous identity. The Flagsmith multivariate flag onboarding_assist assigns them
        to control, inline_help or ai_chat with a 34/33/33 split. Each version sends exposure, completion,
        validation error, help used and duration events to Flagsmith. The managed warehouse turns events into
        Bayesian results, a decision rule checks for at least 95% chance to beat control with no rise in
        errors, and the winner is rolled out with the same flag.
      </desc>
      <defs>
        <marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#64748b" />
        </marker>
      </defs>

      {/* row labels */}
      <text x="20" y="256" fontSize="11" letterSpacing="2" fill="#475569">ASSIGN · EXPOSE · TRACK</text>
      <text x="20" y="490" fontSize="11" letterSpacing="2" fill="#475569">ANALYSE · DECIDE · SHIP</text>

      {/* edges */}
      <g fill="none" strokeWidth="2" markerEnd="url(#fa)">
        <path className="flow-line" d={P.toFlag} stroke="#818cf8" />
        <path className="flow-line" d={P.toControl} stroke="#64748b" />
        <path className="flow-line" d={P.toInline} stroke="#818cf8" />
        <path className="flow-line" d={P.toChat} stroke="#f472b6" />
        <path className="flow-line" d={P.controlOut} stroke="#fbbf24" />
        <path className="flow-line" d={P.inlineOut} stroke="#fbbf24" />
        <path className="flow-line" d={P.chatOut} stroke="#fbbf24" />
        <path className="flow-line" d={P.toWarehouse} stroke="#fbbf24" />
        <path className="flow-line" d={P.toResults} stroke="#818cf8" />
        <path className="flow-line" d={P.toDecision} stroke="#818cf8" />
        <path className="flow-line" d={P.toShip} stroke="#34d399" />
        <path className="flow-line" d={P.loop} stroke="#34d399" strokeDasharray="4 6" />
      </g>
      <text x="262" y="306" fontSize="12" fill="#6ee7b7">↑ roll out with the same flag, no redeploy</text>

      {/* row 1 */}
      <Box x={20} y={78} w={160} h={84} stroke="#475569" title="Visitor" sub={["anonymous identity"]} />
      <Box x={250} y={64} w={220} h={112} stroke="#818cf8" fill="#1e1b4b" title="onboarding_assist" mono sub={["Flagsmith multivariate flag", "100% rollout · 34 / 33 / 33"]} />
      <Box x={560} y={10} w={200} h={60} stroke="#64748b" title="control" mono sub={["plain 7-field form"]} />
      <Box x={560} y={90} w={200} h={60} stroke="#818cf8" title="inline_help" titleColor="#c7d2fe" mono sub={["ⓘ help + ✨ explain"]} />
      <Box x={560} y={170} w={200} h={60} stroke="#f472b6" title="ai_chat" titleColor="#fbcfe8" mono sub={["Claude setup assistant"]} />
      <g>
        <rect x="850" y="18" width="250" height="204" rx="14" fill="#1c1408" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="975" y="48" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fde68a">Events → Flagsmith</text>
        {[
          "exposure (useExperiment)",
          "onboarding_completed",
          "validation_error",
          "help_used",
          "onboarding_duration_seconds",
        ].map((e, i) => (
          <text key={e} x="872" y={80 + i * 28} fontSize="12.5" fill="#f8fafc" fontFamily="var(--font-geist-mono), monospace">
            • {e}
          </text>
        ))}
      </g>

      {/* row 2 */}
      <Box x={880} y={352} w={220} h={100} stroke="#fbbf24" fill="#1c1408" title="Managed warehouse" titleColor="#fde68a" sub={["event ingestion", "no infrastructure"]} />
      <g>
        <rect x="588" y="346" width="224" height="112" rx="14" fill="#0f172a" stroke="#818cf8" strokeWidth="1.5" />
        <text x="700" y="372" textAnchor="middle" fontSize="15" fontWeight="700" fill="#c7d2fe">Bayesian results</text>
        <text x="700" y="390" textAnchor="middle" fontSize="11" fill="#94a3b8">lift · 95% CI · chance to beat control</text>
        <rect x="622" y="420" width="34" height="26" rx="4" fill="#475569" />
        <rect x="683" y="402" width="34" height="44" rx="4" fill="#34d399" />
        <rect x="744" y="408" width="34" height="38" rx="4" fill="#f472b6" />
      </g>
      <g>
        <polygon points="430,328 552,402 430,476 308,402" fill="#052e1f" stroke="#34d399" strokeWidth="1.5" />
        <text x="430" y="392" textAnchor="middle" fontSize="14" fontWeight="700" fill="#a7f3d0">Decision rule</text>
        <text x="430" y="412" textAnchor="middle" fontSize="12" fill="#e2e8f0">≥ 95% to beat control</text>
        <text x="430" y="429" textAnchor="middle" fontSize="12" fill="#e2e8f0">and errors not up</text>
      </g>
      <Box x={20} y={352} w={212} h={100} stroke="#34d399" fill="#064e3b" title="Ship the winner" titleColor="#ffffff" sub={["End Experiment →", "serve inline_help"]} />

      {/* moving packets */}
      <g className="packet">
        {PACKETS.map((p, i) => (
          <circle key={i} r="5.5" fill={p.color}>
            <animateMotion dur={`${p.dur}s`} begin={`${p.begin}s`} repeatCount="indefinite" path={p.path} />
          </circle>
        ))}
      </g>
    </svg>
  );
}
