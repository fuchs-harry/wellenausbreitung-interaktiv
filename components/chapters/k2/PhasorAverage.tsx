"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { c, conj, expj } from "@/lib/complex";
import { fmt, fmtDeg } from "@/lib/format";
import { TAU, deg2rad, rad2deg } from "@/lib/math";
import { ThemeColors } from "@/lib/theme";
import { complexPoyntingZ, instantaneous, periodAverage } from "./physics";

/** Rundung auf 6 Nachkommastellen: identische SSR- und Client-Koordinaten (Hydration). */
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** Canvas-Beschriftung "base" mit hochgestelltem "sup" (z. B. E e^{jωt}). */
function supLabel(ctx: CanvasRenderingContext2D, base: string, sup: string, x: number, y: number, colors: ThemeColors, color: string, maxX = Infinity) {
  ctx.font = "600 13px Geist, system-ui, sans-serif";
  const wb = ctx.measureText(base).width;
  ctx.font = "600 10px Geist, system-ui, sans-serif";
  const total = wb + 1 + ctx.measureText(sup).width;
  if (x + total > maxX - 4) x = x - 12 - total; // near the right edge: put the label left of the arrow tip
  drawLabel(ctx, base, x, y, colors, { color, size: 13, bold: true });
  const wBase = ctx.measureText(base).width;
  drawLabel(ctx, sup, x + wBase + 1, y - 6, colors, { color, size: 10, bold: true });
}

/**
 * Zeiger → Momentanwert → Zeitmittel.
 *   E(t) = Re{E e^{jωt}} = ½(E e^{jωt} + E* e^{−jωt})        (Folie 8 / 11)
 *   P_z(t) = E_x(t)·H_y(t)                                    Gl. (2.21)
 *   T = ½ E × H* = T_w + jT_b,  Zeitmittel von P_z = T_w      Gl. (2.28), Folie 11
 */
export function PhasorAverage() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [phiDeg, setPhiDeg] = useState(45);
  const [showConj, setShowConj] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const wt = TAU * 0.25 * t;
  const E = c(1); // E_x = 1 (Bezugsphase)
  const H = expj(-deg2rad(phiDeg)); // H_y = e^{−jφ}: H eilt um φ nach
  const T = complexPoyntingZ(E, H);
  const avgNum = periodAverage((p) => instantaneous(E, p) * instantaneous(H, p));
  const deg = ((rad2deg(wt) % 720) + 720) % 720;

  const e = (d: number) => instantaneous(E, deg2rad(d));
  const h = (d: number) => instantaneous(H, deg2rad(d));

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <Canvas2D
          height={270}
          ariaLabel="Komplexe Ebene mit rotierenden Zeigern E e^{jωt}, konjugiertem Zeiger E* e^{-jωt} und H e^{jωt}; ihre Projektionen auf die reelle Achse sind die Momentanwerte"
          draw={(ctx, { w, h: hh, colors }) => {
            const cx = w / 2;
            const cy = hh / 2;
            const R = Math.max(30, Math.min(w, hh) / 2 - 28);
            ctx.strokeStyle = colors.grid;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, TAU);
            ctx.stroke();
            ctx.strokeStyle = colors.axis;
            ctx.beginPath();
            ctx.moveTo(cx - R - 14, cy);
            ctx.lineTo(cx + R + 14, cy);
            ctx.moveTo(cx, cy + R + 14);
            ctx.lineTo(cx, cy - R - 14);
            ctx.stroke();
            drawLabel(ctx, "Re", cx + R + 12, cy - 10, colors, { color: colors.fg3, align: "right", size: 12 });
            drawLabel(ctx, "Im", cx + 6, cy - R - 10, colors, { color: colors.fg3, size: 12 });

            const rot = expj(wt);
            const pE = { re: E.re * rot.re - E.im * rot.im, im: E.re * rot.im + E.im * rot.re };
            const pEc = conj(pE); // E* e^{−jωt}
            const pH = { re: H.re * rot.re - H.im * rot.im, im: H.re * rot.im + H.im * rot.re };
            const P = (z: { re: number; im: number }) => [cx + R * z.re, cy - R * z.im] as const;

            // Projektionen auf die reelle Achse
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1;
            for (const [z, col] of [
              [pE, colors.e],
              [pH, colors.h],
            ] as const) {
              const [x, y] = P(z);
              ctx.strokeStyle = col;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, cy);
              ctx.stroke();
            }
            ctx.setLineDash([]);
            if (showConj) {
              const [x, y] = P(pEc);
              ctx.setLineDash([5, 4]);
              ctx.strokeStyle = colors.e;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(x, y);
              ctx.stroke();
              ctx.setLineDash([]);
              supLabel(ctx, "E* e", "−jωt", x + 6, y + (y > cy ? 12 : -12), colors, colors.e, w);
            }
            const [ex, ey] = P(pE);
            const [hx, hy] = P(pH);
            drawArrow(ctx, cx, cy, hx, hy, colors.h, 2.5);
            drawArrow(ctx, cx, cy, ex, ey, colors.e, 2.5);
            supLabel(ctx, "E e", "jωt", ex + 6, ey + (ey > cy ? 12 : -12), colors, colors.e, w);
            supLabel(ctx, "H e", "jωt", hx + 6, hy + (hy > cy ? 12 : -12), colors, colors.h, w);
            // Momentanwerte als Punkte auf der reellen Achse
            for (const [z, col] of [
              [pE, colors.e],
              [pH, colors.h],
            ] as const) {
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.arc(cx + R * z.re, cy, 4.5, 0, TAU);
              ctx.fill();
            }
          }}
        />
        <Plot
          height={270}
          ariaLabel="Zeitverlauf von E_x(t), H_y(t) und der Momentanleistungsflussdichte P_z(t) mit ihrem Zeitmittel T_w"
          x={{ domain: [0, 720], label: "ωt in °", ticks: [0, 180, 360, 540, 720] }}
          y={{ domain: [-1.25, 1.25], label: "normiert" }}
          series={[
            { fn: e, color: "var(--c-e)", label: "Eₓ(t)" },
            { fn: h, color: "var(--c-h)", label: "H_y(t)", width: 2 },
            { fn: (d) => e(d) * h(d), color: "var(--c-s)", label: "P_z(t) = Eₓ(t)·H_y(t)", fill: true, width: 2.5 },
          ]}
          hlines={[{ at: r6(T.re), color: "var(--c-s)", label: "Zeitmittel", dash: "5 3" }]}
          vlines={[{ at: deg, color: "var(--fg-2)", dash: "2 3" }]}
          markers={[
            { x: deg, y: r6(e(deg)), color: "var(--c-e)", r: 4 },
            { x: deg, y: r6(h(deg)), color: "var(--c-h)", r: 4 },
          ]}
          hoverFormatX={(v) => `${fmt(v, 3)}°`}
          hoverFormatY={(v) => fmt(v, 3)}
          legend={false}
        />
      </div>
      <Legend
        items={[
          { label: <span><M>{String.raw`E\,\e^{\j\omega t}`}</M> bzw. <M>{String.raw`E_x(t)=\Re\{E\,\e^{\j\omega t}\}`}</M></span>, color: "var(--c-e)" },
          { label: <span><M>{String.raw`E^*\e^{-\j\omega t}`}</M> (gespiegelt, gleiche Projektion)</span>, color: "var(--c-e)", dash: true },
          { label: <span><M>{String.raw`H\,\e^{\j\omega t}`}</M> bzw. <M>{String.raw`H_y(t)`}</M></span>, color: "var(--c-h)" },
          { label: <span><M>{String.raw`P_z(t)=E_x(t)\,H_y(t)`}</M>, gestrichelt <M>{String.raw`T_w`}</M></span>, color: "var(--c-s)" },
        ]}
      />
      <Controls>
        <Slider
          label={<span>Phasenverschiebung <M>{String.raw`\varphi`}</M> (H eilt E nach)</span>}
          value={phiDeg}
          onChange={setPhiDeg}
          min={-180}
          max={180}
          step={5}
          format={(v) => fmtDeg(v, 0)}
        />
        <div className="flex items-end">
          <Toggle checked={showConj} onChange={setShowConj} label={<span className="ml-2">konjugierten Zeiger <M>{String.raw`E^*\e^{-\j\omega t}`}</M> zeigen</span>} />
        </div>
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`T_w = \Re\{T\}`}</M>, value: fmt(T.re, 3), color: "var(--c-s)" },
            { label: <M>{String.raw`T_b = \Im\{T\}`}</M>, value: fmt(T.im, 3) },
            { label: <span>Mittel von P_z(t), numerisch</span>, value: fmt(Math.abs(avgNum) < 1e-12 ? 0 : avgNum, 3) },
            { label: <M>{String.raw`\tfrac12 |E|^2`}</M>, value: fmt(0.5, 3) },
          ]}
        />
      </div>
    </div>
  );
}
