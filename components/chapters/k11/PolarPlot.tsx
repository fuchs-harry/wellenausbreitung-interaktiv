"use client";

import { ReactNode, useRef } from "react";
import { useSize } from "@/components/viz/hooks";

/** Rundet SVG-Koordinaten (Hydration-stabil). */
export const rd = (v: number) => Math.round(v * 100) / 100;

export type PolarCurve = {
  /** (Winkel in rad, Radius) im Winkelmaß des Diagramms */
  points: [number, number][];
  color: string;
  width?: number;
  dash?: string;
  fillOpacity?: number;
};

export type PolarScales = {
  cx: number;
  cy: number;
  /** Radius des Außenkreises in px */
  R: number;
  /** (Winkel, Radius in Datenmaß) → Bildschirmkoordinaten */
  pt: (a: number, r: number) => [number, number];
};

/**
 * Polardiagramm als SVG.
 *  mode="zenith":  Winkel ϑ' von oben (z-Achse), im Uhrzeigersinn; rechte Hälfte = φ = 0°,
 *                  linke Hälfte = φ = 180° (Beschriftung ϑ = 0…180° auf beiden Seiten, wie Folie S. 230).
 *  mode="azimuth": Winkel φ von rechts (x-Achse), gegen den Uhrzeigersinn (H-Ebene, Folie S. 196).
 */
export function PolarPlot({
  height = 300,
  mode = "zenith",
  rMax = 1,
  rTicks = [0.25, 0.5, 0.75, 1],
  rTickFormat,
  angleStep = 30,
  curves,
  under,
  children,
  ariaLabel,
  corner,
  onPointerAngle,
}: {
  height?: number;
  mode?: "zenith" | "azimuth";
  rMax?: number;
  rTicks?: number[];
  rTickFormat?: (v: number) => string;
  angleStep?: number;
  curves: PolarCurve[];
  under?: (s: PolarScales) => ReactNode;
  children?: (s: PolarScales) => ReactNode;
  ariaLabel?: string;
  /** kleine Beschriftungen in den oberen Ecken, z. B. ["φ = 180°", "φ = 0°"] */
  corner?: [string, string];
  /** Zeiger über dem Diagramm: Winkel (rad, im Diagramm-Winkelmaß) */
  onPointerAngle?: (a: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 320, height });
  const size = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.max(20, size / 2 - 26);
  const pt = (a: number, r: number): [number, number] => {
    const s = (R * Math.max(0, r)) / rMax;
    return mode === "zenith" ? [rd(cx + s * Math.sin(a)), rd(cy - s * Math.cos(a))] : [rd(cx + s * Math.cos(a)), rd(cy - s * Math.sin(a))];
  };
  const scales: PolarScales = { cx, cy, R, pt };

  const path = (pts: [number, number][]) =>
    pts.map(([a, r], i) => {
      const [x, y] = pt(a, r);
      return `${i ? "L" : "M"}${x},${y}`;
    }).join("") + "Z";

  const angles: number[] = [];
  for (let d = 0; d < 360; d += angleStep) angles.push(d);

  const handle = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onPointerAngle) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - cx;
    const y = cy - (e.clientY - r.top);
    let a = mode === "zenith" ? Math.atan2(x, y) : Math.atan2(y, x);
    if (a < 0) a += 2 * Math.PI;
    onPointerAngle(a);
  };

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        className="block"
        style={{ touchAction: onPointerAngle ? "none" : "auto", cursor: onPointerAngle ? "crosshair" : "default" }}
        onPointerDown={(e) => {
          if (!onPointerAngle) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          handle(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) handle(e);
        }}
      >
        {rTicks.map((t) => (
          <circle key={`rc${t}`} cx={rd(cx)} cy={rd(cy)} r={rd((R * t) / rMax)} style={{ fill: "none", stroke: "var(--grid)" }} />
        ))}
        <circle cx={rd(cx)} cy={rd(cy)} r={rd(R)} style={{ fill: "none", stroke: "var(--axis)" }} />
        {angles.map((d) => {
          const a = (d * Math.PI) / 180;
          const [x, y] = pt(a, rMax);
          const [lx, ly] = pt(a, rMax * (1 + 14 / R));
          const lab = mode === "zenith" ? (d <= 180 ? d : 360 - d) : d;
          return (
            <g key={`a${d}`}>
              <line x1={rd(cx)} y1={rd(cy)} x2={x} y2={y} style={{ stroke: "var(--grid)" }} />
              <text x={lx} y={rd(ly + 4)} textAnchor="middle" fontSize={11} style={{ fill: "var(--fg-3)" }}>
                {lab}°
              </text>
            </g>
          );
        })}
        {rTicks.map((t) => {
          const [x, y] = mode === "zenith" ? pt(Math.PI, t) : pt(-Math.PI / 2, t);
          return (
            <text key={`rt${t}`} x={rd(x + 3)} y={rd(y - 3)} fontSize={10} style={{ fill: "var(--fg-3)" }}>
              {rTickFormat ? rTickFormat(t) : String(t).replace(".", ",")}
            </text>
          );
        })}
        {under?.(scales)}
        {curves.map((cv, i) => (
          <path
            key={`c${i}`}
            d={path(cv.points)}
            style={{
              fill: cv.fillOpacity ? cv.color : "none",
              fillOpacity: cv.fillOpacity ?? 0,
              stroke: cv.color,
              strokeWidth: cv.width ?? 2,
              strokeDasharray: cv.dash,
              strokeLinejoin: "round",
            }}
          />
        ))}
        {children?.(scales)}
        {corner && (
          <>
            <text x={6} y={14} fontSize={11} style={{ fill: "var(--fg-2)" }}>
              {corner[0]}
            </text>
            <text x={rd(width - 6)} y={14} textAnchor="end" fontSize={11} style={{ fill: "var(--fg-2)" }}>
              {corner[1]}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

/** Kurvenpunkte für die E-Ebene (zenith): rechts f(ϑ, 0), links f(ϑ, π). */
export function zenithCurve(r: (theta: number, phi: number) => number, n = 360): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (2 * Math.PI * i) / n;
    pts.push(a <= Math.PI ? [a, r(a, 0)] : [a, r(2 * Math.PI - a, Math.PI)]);
  }
  return pts;
}

/** Kreis mit Radius r (für Isotropstrahler, Mittelwert, …) */
export const circleCurve = (r: number, n = 120): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => [(2 * Math.PI * i) / n, r] as [number, number]);
