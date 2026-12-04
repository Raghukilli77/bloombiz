import { useMemo } from "react";

interface Node {
  id: string;
  x: number;
  y: number;
  ring: 0 | 1 | 2 | 3;
  r: number;
}

interface Edge {
  from: string;
  to: string;
}

const SIZE = 640;
const C = SIZE / 2;

/** Small deterministic pseudo-random so the layout is stable between renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildGraph() {
  const rand = seeded(42);
  const rings = [
    { radius: 112, count: 5, offset: -Math.PI / 2, size: 6 },
    { radius: 200, count: 8, offset: -Math.PI / 2 + 0.2, size: 5 },
    { radius: 282, count: 12, offset: -Math.PI / 2 + 0.1, size: 4 },
  ];

  const nodes: Node[] = [{ id: "core", x: C, y: C, ring: 0, r: 13 }];
  const edges: Edge[] = [];

  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.count; i++) {
      const angle = ring.offset + (i / ring.count) * Math.PI * 2 + (rand() - 0.5) * 0.12;
      const radius = ring.radius + (rand() - 0.5) * 18;
      nodes.push({
        id: `r${ri + 1}-${i}`,
        x: C + Math.cos(angle) * radius,
        y: C + Math.sin(angle) * radius,
        ring: (ri + 1) as 1 | 2 | 3,
        r: ring.size,
      });
    }
  });

  const byRing = (n: number) => nodes.filter((nd) => nd.ring === n);
  const dist = (a: Node, b: Node) => Math.hypot(a.x - b.x, a.y - b.y);

  // Core to inner ring.
  byRing(1).forEach((n) => edges.push({ from: "core", to: n.id }));

  // Each outer node links to its nearest inner neighbour.
  [2, 3].forEach((ring) => {
    const inner = byRing(ring - 1);
    byRing(ring).forEach((n) => {
      const nearest = [...inner].sort((a, b) => dist(a, n) - dist(b, n))[0];
      edges.push({ from: nearest.id, to: n.id });
    });
  });

  // A few lateral links within rings for a woven feel.
  [1, 2, 3].forEach((ring) => {
    const list = byRing(ring);
    list.forEach((n, i) => {
      if (i % (ring === 1 ? 1 : 3) === 0) {
        edges.push({ from: n.id, to: list[(i + 1) % list.length].id });
      }
    });
  });

  return { nodes, edges };
}

/** The introduction BloomBiz suggests: core to a mid-ring node to an outer node. */
const MATCH_PATH = ["core", "r1-1", "r2-2", "r3-3"];

const LABELS: Record<string, { text: string; dx: number; dy: number; anchor: "start" | "end" | "middle" }> = {
  core: { text: "Your business", dx: 0, dy: 36, anchor: "middle" },
  "r3-3": { text: "Cold-chain logistics", dx: 14, dy: -12, anchor: "start" },
  "r2-4": { text: "Packaging", dx: -12, dy: 20, anchor: "end" },
  "r3-9": { text: "Compliance", dx: -12, dy: -10, anchor: "end" },
  "r2-7": { text: "Design studio", dx: -12, dy: -12, anchor: "end" },
};

export function NetworkViz({ className }: { className?: string }) {
  const { nodes, edges } = useMemo(buildGraph, []);
  const lookup = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const matchD = MATCH_PATH.map((id, i) => {
    const n = lookup.get(id)!;
    return `${i === 0 ? "M" : "L"}${n.x.toFixed(1)} ${n.y.toFixed(1)}`;
  }).join(" ");

  const target = lookup.get(MATCH_PATH[MATCH_PATH.length - 1])!;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      role="img"
      aria-label="A network of businesses radiating from your company, with one highlighted introduction to a cold-chain logistics partner."
    >
      {/* Orbit guides */}
      {[112, 200, 282].map((r) => (
        <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="#F6F4EC" strokeOpacity="0.07" strokeDasharray="2 6" />
      ))}

      {/* Network edges */}
      <g stroke="#F6F4EC" strokeOpacity="0.2" strokeWidth="1">
        {edges.map((e) => {
          const a = lookup.get(e.from)!;
          const b = lookup.get(e.to)!;
          return <line key={`${e.from}-${e.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>

      {/* The highlighted introduction, drawn once after the network settles */}
      <path
        d={matchD}
        pathLength={1}
        fill="none"
        stroke="#C6A66A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1"
        strokeDashoffset="1"
        className="animate-draw-line"
        style={{ animationDelay: "1.5s" }}
      />

      {/* Nodes */}
      {nodes.map((n, i) => {
        const onPath = MATCH_PATH.includes(n.id);
        const fill = n.ring === 0 ? "#C6A66A" : onPath ? "#C6A66A" : n.ring === 1 ? "#1E9A81" : "#F6F4EC";
        const opacity = n.ring === 0 || onPath ? 1 : n.ring === 3 ? 0.55 : 0.8;
        return (
          <g
            key={n.id}
            className="animate-node-in"
            style={{
              animationDelay: `${n.ring * 220 + i * 18}ms`,
              transformOrigin: `${n.x}px ${n.y}px`,
              transformBox: "view-box",
            }}
          >
            <circle cx={n.x} cy={n.y} r={n.r} fill={fill} fillOpacity={opacity} />
            {n.ring === 0 ? (
              <circle cx={n.x} cy={n.y} r={n.r + 8} fill="none" stroke="#C6A66A" strokeOpacity="0.5" />
            ) : null}
          </g>
        );
      })}

      {/* Pulse at the matched partner */}
      <g style={{ transformOrigin: `${target.x}px ${target.y}px`, transformBox: "view-box" }}>
        <circle
          cx={target.x}
          cy={target.y}
          r={target.r + 3}
          fill="none"
          stroke="#C6A66A"
          strokeWidth="1.5"
          className="animate-pulse-ring"
          style={{ animationDelay: "3.1s", opacity: 0, animationFillMode: "backwards" }}
        />
      </g>

      {/* Labels */}
      <g fontFamily="'Hanken Grotesk', system-ui, sans-serif" fontSize="13" fill="#F6F4EC">
        {Object.entries(LABELS).map(([id, l]) => {
          const n = lookup.get(id);
          if (!n) return null;
          const highlighted = id === "core" || id === "r3-3";
          return (
            <text
              key={id}
              x={n.x + l.dx}
              y={n.y + l.dy}
              textAnchor={l.anchor}
              fillOpacity={highlighted ? 1 : 0.6}
              fontWeight={highlighted ? 500 : 400}
              className="animate-node-in"
              style={{ animationDelay: "1.2s", transformOrigin: "center" }}
            >
              {l.text}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
