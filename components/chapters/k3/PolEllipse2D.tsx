"use client";

import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { TAU } from "@/lib/math";
import { polarizedField } from "./physics";

type Geo = { a: number; b: number; theta: number; sense: 1 | 0 | -1 };

/**
 * Konstanter Ort z = 0, in Ausbreitungsrichtung gesehen (S. 28/30, Abb. 3.4):
 * x nach rechts, y nach unten, z in die Zeichenebene hinein (⊗).
 */
export function PolEllipse2D({ E1, E2, psi, wt, geo, height = 300 }: { E1: number; E2: number; psi: number; wt: number; geo: Geo; height?: number }) {
  return (
    <Canvas2D
      height={height}
      ariaLabel="Spitze des elektrischen Feldvektors an einem festen Ort, in Ausbreitungsrichtung gesehen: sie umläuft eine Ellipse (Grenzfälle Gerade und Kreis)."
      draw={(ctx, { w, h, colors }) => {
        const cx = w / 2;
        const cy = h / 2 + 4;
        const R = Math.min(w, h) * 0.36; // px per V/m
        const P = (x: number, y: number): [number, number] => [cx + x * R, cy + y * R]; // y down
        // axes
        drawArrow(ctx, cx - 1.25 * R, cy, cx + 1.3 * R, cy, colors.axis, 1.2, 7);
        drawArrow(ctx, cx, cy - 1.15 * R, cx, cy + 1.25 * R, colors.axis, 1.2, 7);
        drawLabel(ctx, "x", cx + 1.3 * R + 4, cy - 10, colors, { color: colors.fg2, size: 13 });
        drawLabel(ctx, "y", cx + 8, cy + 1.25 * R - 4, colors, { color: colors.fg2, size: 13 });
        // ⊗ z (into the screen)
        ctx.strokeStyle = colors.fg2;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, TAU);
        ctx.moveTo(cx - 4, cy - 4);
        ctx.lineTo(cx + 4, cy + 4);
        ctx.moveTo(cx + 4, cy - 4);
        ctx.lineTo(cx - 4, cy + 4);
        ctx.stroke();
        drawLabel(ctx, "z", cx - 16, cy + 14, colors, { color: colors.fg2, size: 12 });

        // ellipse trace (one period)
        ctx.strokeStyle = colors.e;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (let i = 0; i <= 240; i++) {
          const [x, y] = polarizedField(E1, E2, psi, (TAU * i) / 240);
          const [px, py] = P(x, y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        // semi-axes a, b and tilt angle θ
        if (geo.a > 1e-6) {
          const ca = Math.cos(geo.theta);
          const sa = Math.sin(geo.theta);
          const [ax, ay] = P(geo.a * ca, geo.a * sa);
          ctx.strokeStyle = colors.fg2;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(ax, ay);
          ctx.stroke();
          drawLabel(ctx, "a", (cx + ax) / 2 + 6 * -sa, (cy + ay) / 2 + 6 * ca - 8, colors, { color: colors.fg, size: 13, bold: true });
          if (geo.b > 0.02 * geo.a) {
            const [bx, by] = P(-geo.b * sa, geo.b * ca);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(bx, by);
            ctx.stroke();
            drawLabel(ctx, "b", (cx + bx) / 2 + 8, (cy + by) / 2, colors, { color: colors.fg, size: 13, bold: true });
          }
          if (Math.abs(geo.theta) > 0.03 && geo.a - geo.b > 0.02 * geo.a) {
            ctx.strokeStyle = colors.series[3];
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx, cy, 0.38 * R, 0, geo.theta, geo.theta < 0);
            ctx.stroke();
            const tm = geo.theta / 2;
            drawLabel(ctx, "θ", cx + 0.5 * R * Math.cos(tm), cy + 0.5 * R * Math.sin(tm), colors, { color: colors.series[3], size: 13, bold: true, align: "center" });
          }
        }

        // components and current vector e(t)
        const [ex, ey] = polarizedField(E1, E2, psi, wt);
        const [tx, ty] = P(ex, ey);
        ctx.globalAlpha = 0.55;
        drawArrow(ctx, cx, cy, tx, cy, colors.e, 1.5, 7);
        drawArrow(ctx, cx, cy, cx, ty, colors.e, 1.5, 7);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors.fg3;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, cy);
        ctx.lineTo(tx, ty);
        ctx.lineTo(cx, ty);
        ctx.stroke();
        ctx.setLineDash([]);
        drawArrow(ctx, cx, cy, tx, ty, colors.e, 3, 11);
        drawLabel(ctx, "e(t)", tx + 8, ty - 8, colors, { color: colors.e, size: 13, bold: true });

        // sense of rotation, drawn just outside the ellipse
        if (geo.sense !== 0) {
          const ph = wt + 0.9;
          const pts: [number, number][] = [];
          for (let i = 0; i <= 12; i++) {
            const [x, y] = polarizedField(E1, E2, psi, ph + (i / 12) * 0.9);
            const r = Math.hypot(x, y) || 1;
            pts.push(P(x * (1 + 0.16 / r), y * (1 + 0.16 / r)));
          }
          ctx.strokeStyle = colors.fg2;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
          const [x1, y1] = pts[pts.length - 2];
          const [x2, y2] = pts[pts.length - 1];
          drawArrow(ctx, x1, y1, x2, y2, colors.fg2, 1.5, 8);
        }
        drawLabel(ctx, "Blick in Ausbreitungsrichtung (+z)", 10, 14, colors, { color: colors.fg3, size: 11 });
      }}
    />
  );
}
