import { useEffect, useId, useMemo, useRef, useState } from "react";

interface SparklineProps {
  data: number[];
  color: string;
  /** Changing this replays the draw-in reveal — pass the city id so it re-animates per target. */
  revealKey: string;
  height?: number;
}

const WIDTH = 100;
const PAD_Y = 3;

/** Catmull-Rom to Bezier — a lightweight local copy (TimelineChart's version isn't exported and
 * operates on a much larger canvas; this one is sized for a tiny inline sparkline). */
function buildSmoothPath(xs: number[], ys: number[]): string {
  if (xs.length === 0) return "";
  if (xs.length === 1) return `M${xs[0]},${ys[0]}`;

  let d = `M${xs[0].toFixed(2)},${ys[0].toFixed(2)}`;
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i - 1] ?? xs[i];
    const y0 = ys[i - 1] ?? ys[i];
    const x1 = xs[i];
    const y1 = ys[i];
    const x2 = xs[i + 1];
    const y2 = ys[i + 1];
    const x3 = xs[i + 2] ?? x2;
    const y3 = ys[i + 2] ?? y2;
    const c1x = x1 + (x2 - x0) / 6;
    const c1y = y1 + (y2 - y0) / 6;
    const c2x = x2 - (x3 - x1) / 6;
    const c2y = y2 - (y3 - y1) / 6;
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}`;
  }
  return d;
}

/**
 * A tiny animated trend line for a single holographic metric tile. Draws itself in with a
 * stroke-dashoffset reveal whenever `revealKey` changes (a new hover/selection target), then lets
 * the `d` attribute transition smoothly on every subsequent data update — modern browsers
 * interpolate `d` directly when the path's command structure is unchanged, which it always is
 * here (fixed point count), so the line glides between shapes instead of redrawing.
 */
export function Sparkline({ data, color, revealKey, height = 32 }: SparklineProps) {
  const uid = useId();
  const pathRef = useRef<SVGPathElement>(null);
  const [dashLength, setDashLength] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const { pathD, areaD } = useMemo(() => {
    if (data.length === 0) return { pathD: "", areaD: "" };
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    const span = hi - lo || 1;
    const stepX = WIDTH / Math.max(1, data.length - 1);
    const xs = data.map((_, i) => i * stepX);
    const ys = data.map((v) => PAD_Y + (1 - (v - lo) / span) * (height - PAD_Y * 2));
    const line = buildSmoothPath(xs, ys);
    const area = line
      ? `${line} L${xs[xs.length - 1].toFixed(2)},${height} L${xs[0].toFixed(2)},${height} Z`
      : "";
    return { pathD: line, areaD: area };
  }, [data, height]);

  useEffect(() => {
    setRevealed(false);
    let frame = requestAnimationFrame(() => {
      let len = 0;
      try {
        len = pathRef.current?.getTotalLength() ?? 0;
      } catch {
        len = 200;
      }
      setDashLength(len);
      frame = requestAnimationFrame(() => setRevealed(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [revealKey]);

  if (!pathD) return null;

  const gradientId = `${uid}-fill`;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} className="h-8 w-full overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path
        d={areaD}
        fill={`url(#${gradientId})`}
        style={{ opacity: revealed ? 1 : 0, transition: "opacity 0.6s ease 0.1s, d 0.5s ease" }}
      />
      <path
        ref={pathRef}
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: dashLength,
          strokeDashoffset: revealed ? 0 : dashLength,
          transition: "stroke-dashoffset 0.9s cubic-bezier(0.16,1,0.3,1), d 0.5s ease",
          filter: `drop-shadow(0 0 3px ${color})`,
        }}
      />
    </svg>
  );
}
