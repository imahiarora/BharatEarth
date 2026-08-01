import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import type { MetricCatalogEntry, MetricSnapshot, MetricType } from "@/simulation/types";

interface TimelineChartProps {
  timeline: MetricSnapshot[];
  metric: MetricType;
  catalogEntry?: MetricCatalogEntry;
}

const WIDTH = 640;
const HEIGHT = 220;
const PADDING_X = 32;
const PADDING_Y = 28;

interface ChartPoint {
  x: number;
  y: number;
  value: number;
}

/** Catmull-Rom to Bezier conversion so the line reads as a smooth curve rather than sharp joints. */
function buildSmoothPath(coords: ChartPoint[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M${coords[0].x.toFixed(2)},${coords[0].y.toFixed(2)}`;

  let d = `M${coords[0].x.toFixed(2)},${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i - 1] ?? coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function formatValue(value: number): string {
  const decimals = Math.abs(value) < 10 ? 1 : 0;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: decimals }).format(value);
}

export function TimelineChart({ timeline, metric, catalogEntry }: TimelineChartProps) {
  const uid = useId();
  const areaGradientId = `${uid}-area`;
  const strokeGradientId = `${uid}-stroke`;
  const glowId = `${uid}-glow`;

  const pathRef = useRef<SVGPathElement>(null);
  const [dashLength, setDashLength] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const points = useMemo(() => timeline.map((snapshot) => snapshot.values[metric]), [timeline, metric]);

  const { min, max } = useMemo(() => {
    const lo = Math.min(...points);
    const hi = Math.max(...points);
    const pad = (hi - lo) * 0.12 || 1;
    return { min: lo - pad, max: hi + pad };
  }, [points]);

  const coords = useMemo<ChartPoint[]>(() => {
    if (points.length === 0) return [];
    const stepX = (WIDTH - PADDING_X * 2) / Math.max(1, points.length - 1);
    return points.map((value, i) => ({
      x: PADDING_X + i * stepX,
      y: PADDING_Y + (1 - (value - min) / (max - min || 1)) * (HEIGHT - PADDING_Y * 2),
      value,
    }));
  }, [points, min, max]);

  const pathD = useMemo(() => buildSmoothPath(coords), [coords]);

  const areaD = useMemo(() => {
    if (!pathD || coords.length === 0) return "";
    const last = coords[coords.length - 1];
    const first = coords[0];
    return `${pathD} L${last.x.toFixed(2)},${(HEIGHT - PADDING_Y).toFixed(2)} L${first.x.toFixed(2)},${(HEIGHT - PADDING_Y).toFixed(2)} Z`;
  }, [pathD, coords]);

  // Reveal the line with a smooth "draw-on" animation whenever the underlying path changes.
  useEffect(() => {
    setRevealed(false);
    let frame = requestAnimationFrame(() => {
      // getTotalLength() isn't implemented in some test environments (e.g. jsdom); fall back
      // to a safe estimate so the reveal animation degrades gracefully instead of throwing.
      let len = 0;
      try {
        len = pathRef.current?.getTotalLength() ?? 0;
      } catch {
        len = 1000;
      }
      setDashLength(len);
      frame = requestAnimationFrame(() => setRevealed(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [pathD]);

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (coords.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = ((event.clientX - rect.left) / rect.width) * WIDTH;
    let closest = 0;
    let bestDist = Infinity;
    coords.forEach((c, i) => {
      const dist = Math.abs(c.x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    });
    setHoverIndex(closest);
  };

  const activePoint = hoverIndex !== null ? coords[hoverIndex] : coords[coords.length - 1];

  return (
    <div className="surface-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-readout">{catalogEntry?.displayName ?? metric} over time</p>
        <p className="font-mono text-2xs text-ink-tertiary">{catalogEntry?.unit}</p>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full touch-none"
        role="img"
        aria-label={`${metric} timeline chart`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={areaGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF9640" stopOpacity="0.32" />
            <stop offset="45%" stopColor="#FF8C3B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FF8C3B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={strokeGradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFC594" />
            <stop offset="55%" stopColor="#FF8C3B" />
            <stop offset="100%" stopColor="#E86F1E" />
          </linearGradient>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {[0, 0.5, 1].map((fraction) => (
          <line
            key={fraction}
            x1={PADDING_X}
            x2={WIDTH - PADDING_X}
            y1={PADDING_Y + fraction * (HEIGHT - PADDING_Y * 2)}
            y2={PADDING_Y + fraction * (HEIGHT - PADDING_Y * 2)}
            stroke="#1B232E"
            strokeWidth={1}
            strokeDasharray={fraction === 1 ? undefined : "2 6"}
          />
        ))}

        {areaD && (
          <path
            d={areaD}
            fill={`url(#${areaGradientId})`}
            style={{ opacity: revealed ? 1 : 0, transition: "opacity 0.8s ease 0.15s" }}
          />
        )}

        {hoverIndex !== null && activePoint && (
          <line
            x1={activePoint.x}
            x2={activePoint.x}
            y1={PADDING_Y}
            y2={HEIGHT - PADDING_Y}
            stroke="#57687D"
            strokeWidth={1}
            strokeDasharray="3 4"
            style={{ transition: "opacity 0.15s ease" }}
          />
        )}

        {pathD && (
          <path
            ref={pathRef}
            d={pathD}
            fill="none"
            stroke={`url(#${strokeGradientId})`}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            filter={`url(#${glowId})`}
            style={{
              strokeDasharray: dashLength,
              strokeDashoffset: revealed ? 0 : dashLength,
              transition: "stroke-dashoffset 1.1s cubic-bezier(0.16,1,0.3,1)",
            }}
          />
        )}

        {activePoint && (
          <g style={{ opacity: revealed ? 1 : 0, transition: "opacity 0.4s ease 0.9s" }}>
            <circle cx={activePoint.x} cy={activePoint.y} r={hoverIndex !== null ? 10 : 8} fill="#FF8C3B" opacity={0.16} style={{ transition: "r 0.2s ease" }} />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r={hoverIndex !== null ? 5 : 4}
              fill="#0B0F14"
              stroke="#FF9640"
              strokeWidth={2}
              style={{ transition: "r 0.15s ease, cx 0.2s ease, cy 0.2s ease" }}
            />
          </g>
        )}
      </svg>
      <div className="mt-1 flex items-center justify-between font-mono text-2xs text-ink-tertiary">
        <span>Month 0</span>
        {activePoint && (
          <span
            className="rounded-sm border border-line bg-surface-raised/80 px-1.5 py-0.5 text-ink-secondary"
            style={{ opacity: hoverIndex !== null ? 1 : 0, transition: "opacity 0.15s ease" }}
          >
            {formatValue(activePoint.value)}
            {catalogEntry?.unit ? ` ${catalogEntry.unit}` : ""} · Month {hoverIndex ?? timeline.length - 1}
          </span>
        )}
        <span>Month {timeline.length - 1}</span>
      </div>
    </div>
  );
}
