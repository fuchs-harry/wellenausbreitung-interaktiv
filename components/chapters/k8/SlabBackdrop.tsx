"use client";

import type { PlotScales } from "@/components/viz/Plot";
import { halo, r2 } from "./state";

/**
 * Hintergrund für Querschnittsplots über x/d (wie S. 164): Metallplatte (x < 0, schraffiert),
 * Raum 1 (0 ≤ x ≤ d, getönt), Grenzfläche x = d (gestrichelt), Raum 2.
 */
export function SlabBackdrop({ s, xMin }: { s: PlotScales; xMin: number }) {
  const x0 = r2(s.sx(xMin));
  const xm = r2(s.sx(0));
  const xd = r2(s.sx(1));
  const hatch: number[] = [];
  for (let y = -20; y < s.h + 20; y += 9) hatch.push(y);
  return (
    <g>
      <rect x={x0} y={0} width={r2(xm - x0)} height={r2(s.h)} style={{ fill: "var(--conductor)" }} />
      {hatch.map((y) => (
        <line
          key={y}
          x1={x0}
          x2={xm}
          y1={r2(y + (xm - x0))}
          y2={y}
          style={{ stroke: "var(--fg-3)", strokeWidth: 1, strokeOpacity: 0.6 }}
        />
      ))}
      <rect x={xm} y={0} width={r2(xd - xm)} height={r2(s.h)} style={{ fill: "var(--medium-2)" }} />
      <line x1={xd} x2={xd} y1={0} y2={r2(s.h)} style={{ stroke: "var(--fg-3)", strokeDasharray: "5 4" }} />
      <text x={r2((xm + xd) / 2)} y={16} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)", ...halo }}>
        Raum 1 (ε₁)
      </text>
      <text x={r2(xd + 8)} y={16} fontSize={12} style={{ fill: "var(--fg-2)", ...halo }}>
        Raum 2 (ε₂)
      </text>
    </g>
  );
}
