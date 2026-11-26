"use client";

/** Small drawing / statistics helpers for Kapitel 13 (no physics here). */

import type { PlotScales } from "@/components/viz/Plot";

export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Histogram normalized to a probability density (area = 1). */
export function histogram(values: ArrayLike<number>, lo: number, hi: number, bins: number) {
  const counts = new Array<number>(bins).fill(0);
  const w = (hi - lo) / bins;
  for (let i = 0; i < values.length; i++) {
    const k = Math.floor((values[i] - lo) / w);
    if (k >= 0 && k < bins) counts[k]++;
  }
  const n = values.length;
  return counts.map((c, k) => ({ x0: lo + k * w, x1: lo + (k + 1) * w, d: c / (n * w) }));
}

/** Histogram bars inside a Plot `under` render prop. */
export function HistBars({ s, bars, color }: { s: PlotScales; bars: { x0: number; x1: number; d: number }[]; color: string }) {
  const y0 = s.sy(0);
  return (
    <g>
      {bars.map((b, i) => {
        if (b.d <= 0) return null;
        const x = r2(s.sx(b.x0));
        const wpx = r2(Math.max(0.5, s.sx(b.x1) - s.sx(b.x0) - 0.6));
        const y = r2(s.sy(b.d));
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={wpx}
            height={r2(Math.max(0, y0 - y))}
            style={{ fill: color, fillOpacity: 0.28, stroke: color, strokeOpacity: 0.55, strokeWidth: 0.6 }}
          />
        );
      })}
    </g>
  );
}

/** Vertical "Dirac" stems with arrow heads (impulse responses, spectral lines). */
export function Stems({
  s,
  items,
}: {
  s: PlotScales;
  items: { x: number; y: number; color: string; label?: string; dash?: boolean; left?: boolean }[];
}) {
  const y0 = s.sy(0);
  return (
    <g>
      {items.map((it, i) => {
        const x = r2(s.sx(it.x));
        const y = r2(s.sy(it.y));
        if (!isFinite(x) || x < -5 || x > s.w + 5) return null;
        const up = y < y0;
        const head = up ? `M${x},${y} L${r2(x - 4.5)},${r2(y + 8)} L${r2(x + 4.5)},${r2(y + 8)} Z` : "";
        return (
          <g key={i}>
            <line
              x1={x}
              x2={x}
              y1={r2(y0)}
              y2={up ? r2(y + 6) : y}
              style={{ stroke: it.color, strokeWidth: 2.5, strokeDasharray: it.dash ? "5 3" : undefined }}
            />
            {up && <path d={head} style={{ fill: it.color }} />}
            {it.label && (
              <text
                x={r2(it.left ? x - 7 : x + 7)}
                y={r2(Math.max(12, y + 4))}
                textAnchor={it.left ? "end" : "start"}
                fontSize={12}
                style={{ fill: "var(--fg)" }}
              >
                {it.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
