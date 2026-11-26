"use client";

import { ReactNode, useId, useRef, useState } from "react";
import { fmt } from "@/lib/format";
import { logTicks, niceTicks } from "@/lib/math";
import { useSize } from "./hooks";

/* ---------------------------------------------------------------- types */

export type Axis = {
  domain: [number, number];
  label?: string;
  log?: boolean;
  ticks?: number[];
  tickFormat?: (v: number) => string;
};

export type Series = {
  /** y = fn(x). Return NaN to leave a gap. */
  fn?: (x: number) => number;
  /** Explicit points (sorted by x for hover). */
  points?: [number, number][];
  /** CSS color, e.g. "var(--c-e)" or "var(--c-2)". */
  color?: string;
  label?: string;
  width?: number;
  dash?: string;
  samples?: number;
  /** Fill area between curve and y=0 (or the bottom of the plot if 0 is outside). */
  fill?: boolean;
  /** Exclude from hover tooltip. */
  noHover?: boolean;
};

export type Marker = { x: number; y: number; color?: string; label?: string; r?: number };
export type RefLine = { at: number; color?: string; label?: string; dash?: string };

export type PlotScales = {
  /** data → pixel (inside plot area, origin = plot area top-left) */
  sx: (x: number) => number;
  sy: (y: number) => number;
  /** pixel → data */
  ix: (px: number) => number;
  iy: (py: number) => number;
  w: number;
  h: number;
};

type PlotProps = {
  x: Axis;
  y: Axis;
  series?: Series[];
  markers?: Marker[];
  vlines?: RefLine[];
  hlines?: RefLine[];
  height?: number;
  legend?: boolean;
  /** where the legend sits; "below" renders it under the plot (use when curves reach the top-right corner) */
  legendPosition?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "below";
  hover?: boolean;
  /** Format of x in the hover tooltip */
  hoverFormatX?: (x: number) => string;
  hoverFormatY?: (y: number) => string;
  /** Custom SVG drawn inside the (clipped) plot area, above grid, below series. */
  under?: (s: PlotScales) => ReactNode;
  /** Custom SVG drawn above the series (not clipped). */
  children?: (s: PlotScales) => ReactNode;
  /** Click / drag in data coordinates (e.g. to move a marker). */
  onPointerData?: (x: number, y: number, type: "down" | "move" | "up") => void;
  ariaLabel?: string;
  margin?: Partial<{ top: number; right: number; bottom: number; left: number }>;
};

/* ---------------------------------------------------------------- helpers */

/** Round pixel coordinates to 0.01 px: identical SVG attributes on server and client (no hydration mismatch). */
const round2 = (v: number) => (isFinite(v) ? Math.round(v * 100) / 100 : v);

function makeScale(axis: Axis, r0: number, r1: number) {
  const [d0, d1] = axis.domain;
  if (axis.log) {
    const l0 = Math.log10(d0);
    const l1 = Math.log10(d1);
    const f = (v: number) => round2(r0 + ((Math.log10(v) - l0) / (l1 - l0)) * (r1 - r0));
    const inv = (p: number) => 10 ** (l0 + ((p - r0) / (r1 - r0)) * (l1 - l0));
    return { f, inv };
  }
  const f = (v: number) => round2(r0 + ((v - d0) / (d1 - d0)) * (r1 - r0));
  const inv = (p: number) => d0 + ((p - r0) / (r1 - r0)) * (d1 - d0);
  return { f, inv };
}

const defaultTickFormat = (v: number) => fmt(v, 4);

function sampleSeries(s: Series, x: Axis): [number, number][] {
  if (s.points) return s.points;
  if (!s.fn) return [];
  const n = s.samples ?? 400;
  const [a, b] = x.domain;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const xv = x.log ? 10 ** (Math.log10(a) + u * (Math.log10(b) - Math.log10(a))) : a + u * (b - a);
    pts.push([xv, s.fn(xv)]);
  }
  return pts;
}

function pathFrom(pts: [number, number][], sx: (v: number) => number, sy: (v: number) => number) {
  let d = "";
  let pen = false;
  for (const [xv, yv] of pts) {
    const px = sx(xv);
    const py = sy(yv);
    if (!isFinite(px) || !isFinite(py)) {
      pen = false;
      continue;
    }
    const cy = Math.max(-1e4, Math.min(1e4, py));
    d += `${pen ? "L" : "M"}${px.toFixed(2)},${cy.toFixed(2)}`;
    pen = true;
  }
  return d;
}

/** Filled area between the curve and the baseline, one closed polygon per finite run (NaN = gap). */
function fillFrom(pts: [number, number][], sx: (v: number) => number, sy: (v: number) => number, base: number) {
  let d = "";
  let run: string[] = [];
  let x0 = 0;
  let x1 = 0;
  const flush = () => {
    if (run.length > 1) d += `M${x0.toFixed(2)},${base}L${run.join("L")}L${x1.toFixed(2)},${base}Z`;
    run = [];
  };
  for (const [xv, yv] of pts) {
    const px = sx(xv);
    const py = sy(yv);
    if (!isFinite(px) || !isFinite(py)) {
      flush();
      continue;
    }
    if (run.length === 0) x0 = px;
    x1 = px;
    run.push(`${px.toFixed(2)},${Math.max(-1e4, Math.min(1e4, py)).toFixed(2)}`);
  }
  flush();
  return d;
}

function valueAt(s: Series, pts: [number, number][], xv: number): number {
  if (s.fn && !s.points) return s.fn(xv);
  if (pts.length === 0) return NaN;
  // outside the x-range this series covers → no value in the tooltip
  let xmin = Infinity;
  let xmax = -Infinity;
  for (const p of pts) {
    if (p[0] < xmin) xmin = p[0];
    if (p[0] > xmax) xmax = p[0];
  }
  const slack = pts.length > 1 ? (xmax - xmin) / (pts.length - 1) : 0;
  if (xv < xmin - slack || xv > xmax + slack) return NaN;
  // nearest point by x (binary search)
  let lo = 0;
  let hi = pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid][0] < xv) lo = mid;
    else hi = mid;
  }
  return Math.abs(pts[lo][0] - xv) < Math.abs(pts[hi][0] - xv) ? pts[lo][1] : pts[hi][1];
}

/* ---------------------------------------------------------------- component */

/**
 * Responsive SVG line plot. Colors are CSS variables so light/dark work automatically.
 *
 *   <Plot
 *     x={{ domain: [0, 90], label: "Θ₁ in °" }}
 *     y={{ domain: [0, 1], label: "|Γ|²" }}
 *     series={[
 *       { fn: (t) => gammaTE(t) ** 2, color: "var(--c-1)", label: "TE" },
 *       { fn: (t) => gammaTM(t) ** 2, color: "var(--c-2)", label: "TM" },
 *     ]}
 *     vlines={[{ at: thetaB, label: "Θ_B" }]}
 *   />
 */
export function Plot({
  x,
  y,
  series = [],
  markers = [],
  vlines = [],
  hlines = [],
  height = 280,
  legend,
  legendPosition = "top-right",
  hover = true,
  hoverFormatX,
  hoverFormatY,
  under,
  children,
  onPointerData,
  ariaLabel,
  margin,
}: PlotProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { width } = useSize(wrapRef, { width: 640, height });
  const clipId = useId().replace(/:/g, "");
  const [hoverPx, setHoverPx] = useState<number | null>(null);
  const dragging = useRef(false);

  const m = {
    top: margin?.top ?? 14,
    right: margin?.right ?? 18,
    bottom: margin?.bottom ?? (x.label ? 46 : 30),
    left: margin?.left ?? (y.label ? 62 : 48),
  };
  const w = Math.max(10, width - m.left - m.right);
  const h = Math.max(10, height - m.top - m.bottom);

  const X = makeScale(x, 0, w);
  const Y = makeScale(y, h, 0);
  const scales: PlotScales = { sx: X.f, sy: Y.f, ix: X.inv, iy: Y.inv, w, h };

  const xticks = x.ticks ?? (x.log ? logTicks(x.domain[0], x.domain[1]) : niceTicks(x.domain[0], x.domain[1], Math.max(3, Math.round(w / 90))));
  const yticks = y.ticks ?? (y.log ? logTicks(y.domain[0], y.domain[1]) : niceTicks(y.domain[0], y.domain[1], Math.max(3, Math.round(h / 50))));
  const xf = x.tickFormat ?? defaultTickFormat;
  const yf = y.tickFormat ?? defaultTickFormat;

  const sampled = series.map((s) => sampleSeries(s, x));

  const labeled = series.filter((s) => s.label);
  const showLegend = legend ?? labeled.length >= 2;

  const toData = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    return { px, py, xv: X.inv(px), yv: Y.inv(py) };
  };

  const zeroY = y.log ? h : Math.min(h, Math.max(0, Y.f(0)));
  const hx = hoverPx !== null ? X.inv(hoverPx) : null;

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none [contain:inline-size]"
      style={{ height: showLegend && legendPosition === "below" ? undefined : height }}
    >
      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={w} height={h} />
          </clipPath>
        </defs>
        <g transform={`translate(${m.left},${m.top})`}>
          {/* grid */}
          {yticks.map((t) => (
            <line key={`gy${t}`} x1={0} x2={w} y1={Y.f(t)} y2={Y.f(t)} style={{ stroke: "var(--grid)" }} />
          ))}
          {xticks.map((t) => (
            <line key={`gx${t}`} x1={X.f(t)} x2={X.f(t)} y1={0} y2={h} style={{ stroke: "var(--grid)" }} />
          ))}
          {/* axes */}
          <line x1={0} x2={w} y1={h} y2={h} style={{ stroke: "var(--axis)" }} />
          <line x1={0} x2={0} y1={0} y2={h} style={{ stroke: "var(--axis)" }} />
          {!y.log && y.domain[0] < 0 && y.domain[1] > 0 && (
            <line x1={0} x2={w} y1={Y.f(0)} y2={Y.f(0)} style={{ stroke: "var(--axis)", strokeOpacity: 0.6 }} />
          )}
          {xticks.map((t) => (
            <text key={`tx${t}`} x={X.f(t)} y={h + 18} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              {xf(t)}
            </text>
          ))}
          {yticks.map((t) => (
            <text key={`ty${t}`} x={-8} y={Y.f(t) + 4} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              {yf(t)}
            </text>
          ))}
          {x.label && (
            <text x={w / 2} y={h + 38} textAnchor="middle" fontSize={13} style={{ fill: "var(--fg-2)" }}>
              {x.label}
            </text>
          )}
          {y.label && (
            <text
              transform={`translate(${-m.left + 16},${h / 2}) rotate(-90)`}
              textAnchor="middle"
              fontSize={13}
              style={{ fill: "var(--fg-2)" }}
            >
              {y.label}
            </text>
          )}

          <g clipPath={`url(#${clipId})`}>
            {under?.(scales)}
            {hlines.map((l, i) => (
              <line
                key={`hl${i}`}
                x1={0}
                x2={w}
                y1={Y.f(l.at)}
                y2={Y.f(l.at)}
                style={{ stroke: l.color ?? "var(--fg-3)", strokeDasharray: l.dash ?? "4 4" }}
              />
            ))}
            {vlines.map((l, i) => (
              <line
                key={`vl${i}`}
                x1={X.f(l.at)}
                x2={X.f(l.at)}
                y1={0}
                y2={h}
                style={{ stroke: l.color ?? "var(--fg-3)", strokeDasharray: l.dash ?? "4 4" }}
              />
            ))}
            {series.map((s, i) => {
              const d = pathFrom(sampled[i], X.f, Y.f);
              if (!d) return null;
              const color = s.color ?? `var(--c-${(i % 8) + 1})`;
              return (
                <g key={`s${i}`}>
                  {s.fill && (
                    <path
                      d={fillFrom(sampled[i], X.f, Y.f, zeroY)}
                      style={{ fill: color, fillOpacity: 0.12, stroke: "none" }}
                    />
                  )}
                  <path
                    d={d}
                    style={{
                      fill: "none",
                      stroke: color,
                      strokeWidth: s.width ?? 2,
                      strokeDasharray: s.dash,
                      strokeLinejoin: "round",
                      strokeLinecap: "round",
                    }}
                  />
                </g>
              );
            })}
          </g>

          {/* ref-line labels (unclipped) */}
          {vlines.map((l, i) =>
            l.label ? (
              <text key={`vlt${i}`} x={X.f(l.at) + 4} y={12} fontSize={12} style={{ fill: "var(--fg-2)" }}>
                {l.label}
              </text>
            ) : null,
          )}
          {hlines.map((l, i) =>
            l.label ? (
              <text key={`hlt${i}`} x={w - 4} y={Y.f(l.at) - 5} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
                {l.label}
              </text>
            ) : null,
          )}

          {markers.map((mk, i) => {
            const px = X.f(mk.x);
            const py = Y.f(mk.y);
            if (!isFinite(px) || !isFinite(py)) return null;
            return (
              <g key={`mk${i}`}>
                <circle cx={px} cy={py} r={(mk.r ?? 5) + 2} style={{ fill: "var(--surface)" }} />
                <circle cx={px} cy={py} r={mk.r ?? 5} style={{ fill: mk.color ?? "var(--fg)" }} />
                {mk.label && (
                  <text x={px + 9} y={py - 8} fontSize={12} style={{ fill: "var(--fg)" }}>
                    {mk.label}
                  </text>
                )}
              </g>
            );
          })}

          {children?.(scales)}

          {/* hover crosshair */}
          {hover && hx !== null && hoverPx !== null && (
            <g pointerEvents="none">
              <line x1={hoverPx} x2={hoverPx} y1={0} y2={h} style={{ stroke: "var(--fg-3)", strokeWidth: 1 }} />
              {series.map((s, i) => {
                if (s.noHover) return null;
                const yv = valueAt(s, sampled[i], hx);
                const py = Y.f(yv);
                if (!isFinite(py) || py < 0 || py > h) return null;
                return (
                  <circle
                    key={`hd${i}`}
                    cx={hoverPx}
                    cy={py}
                    r={4}
                    style={{ fill: s.color ?? `var(--c-${(i % 8) + 1})`, stroke: "var(--surface)", strokeWidth: 2 }}
                  />
                );
              })}
            </g>
          )}

          {/* interaction layer */}
          <rect
            x={0}
            y={0}
            width={w}
            height={h}
            fill="transparent"
            style={{ cursor: onPointerData ? "crosshair" : "default", touchAction: onPointerData ? "none" : "auto" }}
            onPointerMove={(e) => {
              const d = toData(e);
              setHoverPx(d.px);
              if (dragging.current) onPointerData?.(d.xv, d.yv, "move");
            }}
            onPointerLeave={() => setHoverPx(null)}
            onPointerDown={(e) => {
              if (!onPointerData) return;
              (e.currentTarget as SVGRectElement).setPointerCapture(e.pointerId);
              dragging.current = true;
              const d = toData(e);
              onPointerData(d.xv, d.yv, "down");
            }}
            onPointerUp={(e) => {
              if (!onPointerData) return;
              dragging.current = false;
              const d = toData(e);
              onPointerData(d.xv, d.yv, "up");
            }}
          />
        </g>
      </svg>

      {/* tooltip */}
      {hover && hx !== null && hoverPx !== null && series.some((s) => !s.noHover) && (
        <div
          className="pointer-events-none absolute z-10 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs shadow-sm"
          style={{
            left: Math.min(m.left + hoverPx + 12, width - 170),
            top: m.top + 4,
          }}
        >
          <div className="mb-0.5 font-mono text-fg-2">x = {(hoverFormatX ?? defaultTickFormat)(hx)}</div>
          {series.map((s, i) => {
            if (s.noHover) return null;
            const yv = valueAt(s, sampled[i], hx);
            if (!isFinite(yv)) return null;
            return (
              <div key={`tt${i}`} className="flex items-center gap-1.5 font-mono text-fg">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: s.color ?? `var(--c-${(i % 8) + 1})` }}
                />
                <span className="text-fg-2">{s.label ?? `y${i + 1}`}</span>
                <span>{(hoverFormatY ?? ((v: number) => fmt(v, 4)))(yv)}</span>
              </div>
            );
          })}
        </div>
      )}

      {showLegend && (
        <div
          className={`pointer-events-none flex gap-1 rounded-md px-2 py-1 text-xs ${
            legendPosition === "below"
              ? "relative mt-1 flex-row flex-wrap gap-x-4"
              : "absolute flex-col bg-surface/85"
          }`}
          style={
            legendPosition === "below"
              ? { paddingLeft: m.left }
              : {
                  top: legendPosition.startsWith("top") ? m.top + 4 : undefined,
                  bottom: legendPosition.startsWith("bottom") ? m.bottom + 6 : undefined,
                  left: legendPosition.endsWith("left") ? m.left + 8 : undefined,
                  right: legendPosition.endsWith("right") ? m.right + 6 : undefined,
                }
          }
        >
          {labeled.map((s) => {
            const idx = series.indexOf(s);
            const color = s.color ?? `var(--c-${(idx % 8) + 1})`;
            return (
              <div key={`lg${idx}`} className="flex items-center gap-1.5 text-fg">
                <svg width={18} height={8}>
                  <line x1={1} x2={17} y1={4} y2={4} style={{ stroke: color, strokeWidth: 2, strokeDasharray: s.dash }} />
                </svg>
                {s.label}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
