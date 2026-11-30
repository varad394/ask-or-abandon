/**
 * System architecture: who talks to whom.
 * Left: people and tools (visitor, simulator, CLI). Middle: the Next.js app on
 * Vercel and the Claude API. Right: Flagsmith Cloud.
 */

const MONO = "var(--font-geist-mono), monospace";

function Card(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
  title: string;
  lines: string[];
  fill?: string;
  titleColor?: string;
}) {
  return (
    <g>
      <rect x={props.x} y={props.y} width={props.w} height={props.h} rx="12" fill={props.fill ?? "#0f172a"} stroke={props.stroke} strokeWidth="1.5" />
      <text x={props.x + 16} y={props.y + 26} fontSize="14.5" fontWeight="700" fill={props.titleColor ?? "#f1f5f9"}>
        {props.title}
      </text>
      {props.lines.map((l, i) => (
        <text key={l} x={props.x + 16} y={props.y + 48 + i * 18} fontSize="12" fill="#94a3b8" fontFamily={l.startsWith("·") ? undefined : MONO}>
          {l}
        </text>
      ))}
    </g>
  );
}

function Label(props: { x: number; y: number; text: string; color?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={props.x} y={props.y} fontSize="11.5" textAnchor={props.anchor ?? "middle"} fill={props.color ?? "#cbd5e1"}>
      {props.text}
    </text>
  );
}

const EDGES = {
  cli: "M232 70 C470 70 560 98 742 98",
  visitorApp: "M232 240 L330 240",
  appFlags: "M612 220 C672 220 682 112 742 112",
  appEvents: "M612 282 C672 282 682 206 742 206",
  appAssist: "M470 336 L470 368",
  assistClaude: "M470 430 L470 470",
  sim: "M232 430 C268 430 268 548 304 548 L668 548 C700 548 700 226 742 226",
  eventsWh: "M906 242 L906 272",
  whExp: "M906 342 L906 372",
};

export function ArchitectureDiagram() {
  return (
    <svg viewBox="0 0 1120 574" className="h-auto w-full" role="img" aria-labelledby="arch-title arch-desc">
      <title id="arch-title">System architecture</title>
      <desc id="arch-desc">
        A visitor uses the Next.js app on Vercel. The app gets its variant from the Flagsmith edge API and
        sends exposure and conversion events to the Flagsmith events API. Its /api/assist route calls the
        Claude API and never forwards email or registration numbers. A Node.js traffic simulator uses the
        Flagsmith Node SDK to get variants and send events for simulated visitors. The Flagsmith CLI and REST
        API created the flag, metrics and experiment. Events flow into the managed warehouse and the
        experiment’s Bayesian analysis.
      </desc>
      <defs>
        <marker id="aa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#64748b" />
        </marker>
      </defs>

      {/* containers */}
      <rect x="300" y="150" width="342" height="300" rx="18" fill="none" stroke="#334155" strokeDasharray="6 6" />
      <text x="318" y="174" fontSize="12" letterSpacing="1.5" fill="#64748b">VERCEL</text>
      <rect x="712" y="28" width="392" height="520" rx="18" fill="#140f2e" stroke="#4338ca" strokeDasharray="6 6" />
      <text x="730" y="52" fontSize="12" letterSpacing="1.5" fill="#818cf8">FLAGSMITH CLOUD</text>

      {/* edges */}
      <g fill="none" strokeWidth="2" markerEnd="url(#aa)">
        <path className="flow-line" d={EDGES.cli} stroke="#64748b" strokeDasharray="4 6" />
        <path className="flow-line" d={EDGES.visitorApp} stroke="#818cf8" />
        <path className="flow-line" d={EDGES.appFlags} stroke="#818cf8" />
        <path className="flow-line" d={EDGES.appEvents} stroke="#fbbf24" />
        <path className="flow-line" d={EDGES.appAssist} stroke="#f472b6" />
        <path className="flow-line" d={EDGES.assistClaude} stroke="#f472b6" />
        <path className="flow-line" d={EDGES.sim} stroke="#fbbf24" />
        <path className="flow-line" d={EDGES.eventsWh} stroke="#fbbf24" />
        <path className="flow-line" d={EDGES.whExp} stroke="#fbbf24" />
      </g>
      <Label x={470} y={62} text="set up flag · variants · metrics · experiment · read results" color="#94a3b8" />
      <Label x={690} y={150} text="variant" />
      <Label x={690} y={262} text="events" color="#fde68a" />
      <Label x={484} y={564} text="simulator: getExperimentFlag · trackEvent · close()" color="#fde68a" />

      {/* left: people and tools */}
      <Card x={20} y={30} w={212} h={84} stroke="#475569" title="Flagsmith CLI" lines={["flagsmith feature …", "flagsmith api …"]} />
      <Card x={20} y={196} w={212} h={88} stroke="#475569" title="Visitor" lines={["anonymous ID", "in localStorage"]} />
      <Card x={20} y={384} w={212} h={92} stroke="#fbbf24" title="Traffic simulator" lines={["@flagsmith/nodejs", "· 630 visitors, 4 waves"]} />

      {/* middle: the app */}
      <Card
        x={330}
        y={188}
        w={282}
        h={148}
        stroke="#818cf8"
        fill="#1e1b4b"
        titleColor="#e0e7ff"
        title="Next.js 16 app"
        lines={["FlagsmithProvider(identity)", "useExperiment → exposure", "trackEvent · flushEvents", "· control / inline_help / ai_chat"]}
      />
      <Card x={330} y={368} w={282} h={62} stroke="#f472b6" title="/api/assist" lines={["· rate-limited · no email or reg. no."]} />
      <Card x={330} y={470} w={282} h={62} stroke="#f472b6" fill="#2a0f1f" titleColor="#fbcfe8" title="Claude API" lines={["claude-opus-5-5 · mock w/o key"]} />

      {/* right: Flagsmith */}
      <Card x={742} y={70} w={330} h={60} stroke="#818cf8" title="Edge API" lines={["flags & identities"]} />
      <Card x={742} y={182} w={330} h={60} stroke="#fbbf24" title="Events API" lines={["exposures & conversions"]} />
      <Card x={742} y={272} w={330} h={70} stroke="#fbbf24" fill="#1c1408" titleColor="#fde68a" title="Managed warehouse" lines={["· connection 14187"]} />
      <Card
        x={742}
        y={372}
        w={330}
        h={150}
        stroke="#34d399"
        fill="#052e1f"
        titleColor="#a7f3d0"
        title="Experiment 3102"
        lines={["· flag onboarding_assist, 34/33/33", "· 4 metrics, 1 primary", "· Bayesian: lift, 95% CI,", "  chance to beat control"]}
      />

      {/* packets */}
      <g className="packet">
        <circle r="5" fill="#a5b4fc">
          <animateMotion dur="2.4s" repeatCount="indefinite" path="M232 240 L470 240 L612 220 C672 220 682 112 742 112" />
        </circle>
        <circle r="5" fill="#fbbf24">
          <animateMotion dur="2.8s" begin="0.9s" repeatCount="indefinite" path={`M612 282 C672 282 682 206 742 206 L906 206 L906 372`} />
        </circle>
        <circle r="5" fill="#fbbf24">
          <animateMotion dur="4.2s" begin="0.4s" repeatCount="indefinite" path={EDGES.sim} />
        </circle>
        <circle r="5" fill="#f472b6">
          <animateMotion dur="2.2s" begin="1.4s" repeatCount="indefinite" path="M470 336 L470 470" />
        </circle>
      </g>
    </svg>
  );
}
