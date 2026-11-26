"use client";

import { Scene3D, Scene3DApi, Vec3, View3D } from "@/components/viz/Scene3D";

/** Kugelkoordinaten → kartesisch (z nach oben, wie Folie S. 198) */
export const sph = (r: number, th: number, ph: number): Vec3 => [
  r * Math.sin(th) * Math.cos(ph),
  r * Math.sin(th) * Math.sin(ph),
  r * Math.cos(th),
];

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "").trim();
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h.slice(0, 6), 16);
  return Number.isNaN(n) ? [128, 128, 128] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mix = (a: number[], b: number[], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

/**
 * Räumliche Richtcharakteristik r = radius(ϑ, φ) als schattierte Fläche (graue Darstellung wie Folie S. 198),
 * gezeichnet mit dem Maleralgorithmus auf Scene3D. `extra` zeichnet danach (Schnitte, Pfeile …).
 */
export function Pattern3D({
  radius,
  height = 300,
  extent = 1.25,
  nTh = 40,
  nPh = 56,
  initialView = { azimuth: -0.6, elevation: 0.32 },
  extra,
  ariaLabel,
  axes = true,
}: {
  radius: (th: number, ph: number) => number;
  height?: number;
  extent?: number;
  nTh?: number;
  nPh?: number;
  initialView?: View3D;
  extra?: (g: Scene3DApi) => void;
  ariaLabel?: string;
  axes?: boolean;
}) {
  return (
    <Scene3D
      up="z"
      height={height}
      extent={extent}
      initialView={initialView}
      ariaLabel={ariaLabel}
      draw={(g) => {
        const { ctx, colors, project } = g;
        // Blickrichtung aus der (linearen) Tiefe der Projektion
        const d0 = project([0, 0, 0])[2];
        const v: Vec3 = [project([1, 0, 0])[2] - d0, project([0, 1, 0])[2] - d0, project([0, 0, 1])[2] - d0];
        const vl = Math.hypot(v[0], v[1], v[2]) || 1;

        const P: Vec3[][] = [];
        for (let i = 0; i <= nTh; i++) {
          const th = (Math.PI * i) / nTh;
          const row: Vec3[] = [];
          for (let j = 0; j <= nPh; j++) {
            const ph = (2 * Math.PI * j) / nPh;
            row.push(sph(radius(th, ph), th, ph));
          }
          P.push(row);
        }
        const S = P.map((row) => row.map((p) => project(p)));
        const quads: { d: number; i: number; j: number; l: number }[] = [];
        for (let i = 0; i < nTh; i++) {
          for (let j = 0; j < nPh; j++) {
            const a = P[i][j], b = P[i + 1][j], cc = P[i + 1][j + 1], dd = P[i][j + 1];
            const e1 = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
            const e2 = [dd[0] - b[0], dd[1] - b[1], dd[2] - b[2]];
            const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
            const nl = Math.hypot(n[0], n[1], n[2]);
            if (nl < 1e-9) continue;
            const l = Math.abs(n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / (nl * vl);
            const d = (S[i][j][2] + S[i + 1][j][2] + S[i + 1][j + 1][2] + S[i][j + 1][2]) / 4;
            quads.push({ d, i, j, l });
          }
        }
        quads.sort((p, q) => p.d - q.d);
        const lo = rgb(colors.surface2);
        const hi = rgb(colors.dark ? colors.fg3 : colors.axis);
        ctx.lineWidth = 0.6;
        for (const q of quads) {
          const pts = [S[q.i][q.j], S[q.i + 1][q.j], S[q.i + 1][q.j + 1], S[q.i][q.j + 1]];
          const col = mix(lo, hi, 0.2 + 0.7 * (1 - q.l));
          ctx.fillStyle = col;
          ctx.strokeStyle = col;
          ctx.beginPath();
          pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        if (axes) g.axes([1.15, 1.15, 1.15], ["x", "y", "z"]);
        extra?.(g);
      }}
    />
  );
}

/** Linie auf dem Muster; Abschnitte hinter dem Ursprung gestrichelt/blass. */
export function depthLine(g: Scene3DApi, pts: Vec3[], color: string, width = 2.5) {
  const d0 = g.project([0, 0, 0])[2];
  for (let k = 0; k < pts.length - 1; k++) {
    const behind = (g.project(pts[k])[2] + g.project(pts[k + 1])[2]) / 2 < d0;
    g.line(pts[k], pts[k + 1], { color, width, alpha: behind ? 0.35 : 1, dash: behind ? [4, 4] : undefined });
  }
}
