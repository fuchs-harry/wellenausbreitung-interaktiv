"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtDeg } from "@/lib/format";
import { ThemeColors } from "@/lib/theme";
import { brewsterAngle, criticalAngle, DEG, relIndex, snellTheta2 } from "./physics";

/** Text with a small subscript, e.g. k_e, drawn on canvas. */
function drawSub(ctx: CanvasRenderingContext2D, main: string, sub: string, x: number, y: number, colors: ThemeColors, color: string) {
  drawLabel(ctx, main, x, y, colors, { color, size: 14, bold: true });
  const w = ctx.measureText(main).width;
  drawLabel(ctx, sub, x + w + 1, y + 5, colors, { color, size: 11, bold: true });
}

/**
 * Bild 1: Reflexion und Brechung. Phasenflächen (Wellenberge) der einfallenden und der
 * transmittierten Welle treffen sich auf der Grenzfläche in denselben Punkten
 * (Folie 41: −jk1 sinΘe = −jk1 sinΘr = −jk2 sinΘt für alle x) → Reflexionsgesetz und Snellius (Folie 42).
 */
export function RayGeometry() {
  const ref = useRef<HTMLDivElement>(null);
  const [thetaDeg, setThetaDeg] = useState(40);
  const [n1, setN1] = useState(1);
  const [n2, setN2] = useState(1.5);
  const [showR, setShowR] = useState(false);
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const th1 = thetaDeg * DEG;
  const th2 = snellTheta2(th1, n1, n2);
  const total = Number.isNaN(th2);
  const n = relIndex(n1, n2);
  const thB = brewsterAngle(n);
  const th1T = criticalAngle(n);
  const tau = (0.5 * t) % 1; // ωt / 2π, eine Periode in 2 s
  const s1 = Math.sin(th1);
  const c1 = Math.cos(th1);

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Canvas2D
        height={330}
        ariaLabel="Strahlengang an der Grenzfläche zweier Dielektrika mit Phasenflächen der einfallenden, reflektierten und transmittierten Welle"
        draw={(ctx, { w, h, colors }) => {
          const ox = w / 2;
          const oy = h / 2;
          const L = Math.max(24, Math.min(36, w / 18)); // px pro λ1
          const X = (x: number) => ox + x * L;
          const Y = (z: number) => oy + z * L;
          const xr = w / 2 / L;
          const zr = h / 2 / L;

          // media
          ctx.fillStyle = colors.medium1;
          ctx.fillRect(0, 0, w, oy);
          ctx.fillStyle = colors.medium2;
          ctx.fillRect(0, oy, w, h - oy);

          // phase fronts i·r = q, q = (N + τ)·spacing; drawn inside one half-space
          const fronts = (ix: number, iz: number, spacing: number, upper: boolean, color: string, dash: number[]) => {
            ctx.save();
            ctx.beginPath();
            if (upper) ctx.rect(0, 0, w, oy);
            else ctx.rect(0, oy, w, h - oy);
            ctx.clip();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.3;
            ctx.setLineDash(dash);
            const corners = [
              [-xr, -zr],
              [xr, -zr],
              [-xr, zr],
              [xr, zr],
            ].map(([x, z]) => x * ix + z * iz);
            const qmin = Math.min(...corners);
            const qmax = Math.max(...corners);
            const big = 3 * (xr + zr);
            for (let N = Math.floor(qmin / spacing) - 1; N <= Math.ceil(qmax / spacing) + 1; N++) {
              const q = (N + tau) * spacing;
              const px = q * ix;
              const pz = q * iz;
              ctx.beginPath();
              ctx.moveTo(X(px - big * iz), Y(pz + big * ix));
              ctx.lineTo(X(px + big * iz), Y(pz - big * ix));
              ctx.stroke();
            }
            ctx.restore();
          };
          ctx.globalAlpha = 0.55;
          fronts(s1, c1, 1, true, colors.e, []);
          if (showR) fronts(s1, -c1, 1, true, colors.fg3, [5, 4]);
          if (!total) fronts(Math.sin(th2), Math.cos(th2), n1 / n2, false, colors.e, []);
          ctx.globalAlpha = 1;

          // interface + normal
          ctx.strokeStyle = colors.fg;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, oy);
          ctx.lineTo(w, oy);
          ctx.stroke();
          ctx.strokeStyle = colors.fg3;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ox, 0);
          ctx.lineTo(ox, h);
          ctx.stroke();

          // critical angle direction (only n2 < n1)
          const R = Math.min(w / 2, h / 2) - 14;
          if (!Number.isNaN(th1T)) {
            ctx.strokeStyle = colors.fg3;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox - R * Math.sin(th1T), oy - R * Math.cos(th1T));
            ctx.stroke();
            drawLabel(ctx, "Θ₁T", ox - R * Math.sin(th1T) - 4, oy - R * Math.cos(th1T) + 10, colors, { color: colors.fg2, size: 12, align: "right" });
          }
          ctx.setLineDash([]);

          // trace points on the interface: spacing λx = λ1 / sinΘ1
          if (s1 > 0.05) {
            ctx.fillStyle = colors.e;
            const lx = 1 / s1;
            for (let N = Math.floor(-xr / lx) - 1; N <= Math.ceil(xr / lx) + 1; N++) {
              const x = (N + tau) * lx;
              ctx.beginPath();
              ctx.arc(X(x), oy, 3.5, 0, 2 * Math.PI);
              ctx.fill();
            }
          }

          // rays
          drawArrow(ctx, ox - R * s1, oy - R * c1, ox, oy, colors.s, 3, 11);
          drawArrow(ctx, ox, oy, ox + R * s1, oy - R * c1, colors.s, 3, 11);
          if (!total) drawArrow(ctx, ox, oy, ox + R * Math.sin(th2), oy + R * Math.cos(th2), colors.s, 3, 11);
          drawSub(ctx, "k", "e", ox - R * 0.62 * s1 - 26, oy - R * 0.62 * c1, colors, colors.s);
          drawSub(ctx, "k", "r", ox + R * 0.62 * s1 + 10, oy - R * 0.62 * c1, colors, colors.s);
          if (!total) drawSub(ctx, "k", "t", ox + R * 0.62 * Math.sin(th2) + 10, oy + R * 0.62 * Math.cos(th2), colors, colors.s);

          // angle arcs
          ctx.strokeStyle = colors.fg;
          ctx.lineWidth = 1.2;
          const ra = 44;
          if (th1 > 0.02) {
            ctx.beginPath();
            ctx.arc(ox, oy, ra, -Math.PI / 2 - th1, -Math.PI / 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(ox, oy, ra + 6, -Math.PI / 2, -Math.PI / 2 + th1);
            ctx.stroke();
            const a1 = -Math.PI / 2 - th1 / 2;
            drawLabel(ctx, "Θ₁", ox + (ra + 14) * Math.cos(a1), oy + (ra + 14) * Math.sin(a1), colors, { align: "right", size: 13 });
            const a2 = -Math.PI / 2 + th1 / 2;
            drawLabel(ctx, "Θ₁", ox + (ra + 18) * Math.cos(a2), oy + (ra + 18) * Math.sin(a2), colors, { size: 13 });
          }
          if (!total && th2 > 0.02) {
            ctx.beginPath();
            ctx.arc(ox, oy, ra, Math.PI / 2 - th2, Math.PI / 2);
            ctx.stroke();
            const a3 = Math.PI / 2 - th2 / 2;
            drawLabel(ctx, "Θ₂", ox + (ra + 10) * Math.cos(a3), oy + (ra + 10) * Math.sin(a3), colors, { size: 13 });
          }

          drawLabel(ctx, `Medium 1 · n₁ = ${fmt(n1, 3)}`, 10, 14, colors, { size: 12, color: colors.fg2 });
          drawLabel(ctx, `Medium 2 · n₂ = ${fmt(n2, 3)}`, 10, h - 14, colors, { size: 12, color: colors.fg2 });
          drawLabel(ctx, "x", w - 12, oy - 10, colors, { size: 12, color: colors.fg2 });
          drawLabel(ctx, "z", ox + 8, h - 14, colors, { size: 12, color: colors.fg2 });
          if (total) {
            drawLabel(ctx, "Totalreflexion: keine transmittierte Welle", ox + 12, oy + 40, colors, { size: 13, bold: true });
            drawLabel(ctx, "(Feld in Medium 2 evaneszent, s. Bild 3)", ox + 12, oy + 60, colors, { size: 12, color: colors.fg2 });
          }
        }}
      />
      <Legend
        items={[
          { label: "Ausbreitungsrichtungen kₑ, kᵣ, kₜ", color: "var(--c-s)" },
          { label: "Phasenflächen (Wellenberge)", color: "var(--c-e)" },
          ...(showR ? [{ label: "Phasenflächen der reflektierten Welle", color: "var(--fg-3)", dash: true }] : []),
          { label: "Spurpunkte auf der Grenzfläche", color: "var(--c-e)" },
        ]}
      />
      <Controls cols={3}>
        <Slider label={<M>{String.raw`\Theta_1`}</M>} value={thetaDeg} onChange={setThetaDeg} min={0} max={89} step={0.5} format={(v) => fmtDeg(v, 1)} />
        <Slider label={<M>{String.raw`n_1`}</M>} value={n1} onChange={setN1} min={1} max={3} step={0.01} format={(v) => fmt(v, 3)} />
        <Slider label={<M>{String.raw`n_2`}</M>} value={n2} onChange={setN2} min={1} max={3} step={0.01} format={(v) => fmt(v, 3)} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
          <Toggle checked={showR} onChange={setShowR} label={<span className="pl-2">reflektierte Phasenflächen</span>} />
        </div>
        <Readout
          items={[
            { label: <M>{String.raw`\Theta_2`}</M>, value: total ? "– (Totalreflexion)" : fmtDeg(th2 / DEG, 1) },
            { label: <M>{String.raw`\lambda_x = \lambda_1/\sin\Theta_1`}</M>, value: s1 > 1e-3 ? `${fmt(1 / s1, 3)} λ₁` : "∞" },
            { label: <M>{String.raw`\Theta_B`}</M>, value: fmtDeg(thB / DEG, 1) },
            { label: <M>{String.raw`\Theta_{1T}`}</M>, value: Number.isNaN(th1T) ? "– (n₂ ≥ n₁)" : fmtDeg(th1T / DEG, 1) },
          ]}
        />
      </div>
    </div>
  );
}
