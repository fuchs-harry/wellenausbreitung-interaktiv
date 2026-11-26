"use client";

import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { TAU } from "@/lib/math";

/** Plot margins of <Plot> with a y label, so the strip lines up with the plot below. */
const ML = 62;
const MR = 18;

// Lookup table for placing arrow columns with a local density ∝ |cos u| (drawing geometry only).
const NT = 2048;
const CUM: number[] = (() => {
  const c = [0];
  for (let i = 1; i <= NT; i++) {
    const u = (TAU * (i - 0.5)) / NT;
    c.push(c[i - 1] + Math.abs(Math.cos(u)) * (TAU / NT));
  }
  return c;
})();
function columnPhases(n: number): number[] {
  const total = CUM[NT];
  const out: number[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const target = ((i + 0.5) / n) * total;
    while (j < NT && CUM[j + 1] < target) j++;
    out.push((TAU * (j + 0.5)) / NT);
  }
  return out;
}

/**
 * S. 26 "Wie symbolisieren wir die Stärke von Feldern?" for e_x ~ cos(ωt − kz), h_y = e_x/η:
 * "Dichte der Vektoren" (arrow density ∝ |e|) or "Länge der Vektoren" (arrow length ∝ e).
 * H points out of / into the drawing plane (⊙ / ⊗) because x is up and z to the right.
 */
export function FieldStrip({ mode, wt, k, zMax, height = 130 }: { mode: "dichte" | "laenge"; wt: number; k: number; zMax: number; height?: number }) {
  return (
    <Canvas2D
      height={height}
      ariaLabel={
        mode === "dichte"
          ? "Momentaufnahme der Welle: die Feldstärke ist durch die Dichte der Pfeile dargestellt"
          : "Momentaufnahme der Welle: die Feldstärke ist durch die Länge der Pfeile dargestellt"
      }
      draw={(ctx, { w, h, colors }) => {
        const pw = w - ML - MR;
        const sx = (z: number) => ML + (z / zMax) * pw;
        const y0 = h / 2;
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ML, y0);
        ctx.lineTo(w - MR, y0);
        ctx.stroke();
        drawLabel(ctx, "z", w - MR + 4, y0, colors, { color: colors.fg2, size: 12 });
        drawLabel(ctx, "E ↑", 8, 18, colors, { color: colors.e, size: 12, bold: true });
        drawLabel(ctx, "H ⊙ ⊗", 8, h - 16, colors, { color: colors.h, size: 12, bold: true });
        const lambdaPx = ((TAU / k) / zMax) * pw;
        const half = h / 2 - 10;

        if (mode === "laenge") {
          const nCols = Math.max(8, Math.min(140, Math.floor(pw / 9)));
          for (let i = 0; i <= nCols; i++) {
            const z = (zMax * i) / nCols;
            const e = Math.cos(wt - k * z);
            const x = sx(z);
            drawArrow(ctx, x, y0, x, y0 - e * half, colors.e, 1.5, 6);
          }
          return;
        }

        // "Dichte": columns fixed in the phase u = ωt − kz, so they travel with the wave
        const n = Math.max(4, Math.min(16, 4 * Math.floor((0.64 * lambdaPx) / 8 / 4)));
        const phases = columnPhases(n);
        const uMin = wt - k * zMax;
        const m0 = Math.floor(uMin / TAU) - 1;
        const m1 = Math.ceil(wt / TAU) + 1;
        const rows = 4;
        const dy = (2 * half) / rows;
        for (let m = m0; m <= m1; m++) {
          for (const p of phases) {
            const u = TAU * m + p;
            const z = (wt - u) / k;
            if (z < 0 || z > zMax) continue;
            const up = Math.cos(u) >= 0;
            const x = sx(z);
            for (let r = 0; r < rows; r++) {
              const ya = y0 - half + r * dy;
              const yb = ya + dy * 0.62;
              if (up) drawArrow(ctx, x, yb, x, ya, colors.e, 1.3, 5);
              else drawArrow(ctx, x, ya, x, yb, colors.e, 1.3, 5);
              // H symbol between arrows
              const yc = ya + dy * 0.82;
              ctx.strokeStyle = colors.h;
              ctx.fillStyle = colors.h;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.arc(x, yc, 2.6, 0, TAU);
              ctx.stroke();
              if (up) {
                ctx.beginPath();
                ctx.arc(x, yc, 0.9, 0, TAU);
                ctx.fill();
              } else {
                ctx.beginPath();
                ctx.moveTo(x - 1.8, yc - 1.8);
                ctx.lineTo(x + 1.8, yc + 1.8);
                ctx.moveTo(x + 1.8, yc - 1.8);
                ctx.lineTo(x - 1.8, yc + 1.8);
                ctx.stroke();
              }
            }
          }
        }
      }}
    />
  );
}
