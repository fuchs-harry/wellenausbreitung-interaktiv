"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { Button, Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtDeg, fmtSI, superscript } from "@/lib/format";
import { c } from "@/lib/complex";
import { TAU, rad2deg } from "@/lib/math";
import { EPS0, METALS, complexPermittivity, currentDensities, lossTangent } from "./physics";

const COND = "var(--c-4)"; // Leitungsstromdichte σE
const DISP = "var(--c-1)"; // Verschiebungsstromdichte jωεE
const decadeLabel = (v: number) => `10${superscript(Math.round(Math.log10(v)))}`;

/**
 * Komplexe DK und Verlustwinkel (Folie 8):  δ = ε − jσ/ω,  tan θ = σ/(ωε),
 * Beispiel ∇×H = σE + jωεE = jωδE als Zeigerdiagramm der Stromdichten.
 */
export function LossAngle() {
  const [sigma, setSigma] = useState(1e-2);
  const [er, setEr] = useState(10);
  const [f, setF] = useState(1e8);

  const eps = er * EPS0;
  const omega = TAU * f;
  const tanT = lossTangent(eps, sigma, omega);
  const theta = Math.atan(tanT);
  const delta = complexPermittivity(eps, sigma, omega);
  const fCross = sigma / (TAU * eps); // Frequenz mit σ = ωε, d. h. tan θ = 1
  const cu = METALS[1];

  // Zeiger für E = 1 (reell, Bezugsphase)
  const J = currentDensities(c(1), eps, sigma, omega);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-2">
          <Canvas2D
            height={280}
            ariaLabel={`Zeigerdiagramm der Stromdichten: Leitungsstrom sigma E reell, Verschiebungsstrom j omega epsilon E imaginär, Summe j omega delta E unter dem Verlustwinkel theta = ${fmt(rad2deg(theta), 3)} Grad zur imaginären Achse`}
            draw={(ctx, { w, h, colors }) => {
              const ox = 44;
              const oy = h - 40;
              const R = Math.max(40, Math.min(w - ox - 30, oy - 30));
              const tot = Math.hypot(J.total.re, J.total.im);
              const s = R / tot; // Gesamtstromdichte immer gleich lang (normiert)
              // Achsen
              ctx.strokeStyle = colors.axis;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(ox - 10, oy);
              ctx.lineTo(w - 10, oy);
              ctx.moveTo(ox, oy + 10);
              ctx.lineTo(ox, 12);
              ctx.stroke();
              drawLabel(ctx, "Re", w - 14, oy + 14, colors, { color: colors.fg3, align: "right", size: 12 });
              drawLabel(ctx, "Im", ox + 6, 16, colors, { color: colors.fg3, size: 12 });

              const px = (z: { re: number; im: number }) => [ox + z.re * s, oy - z.im * s] as const;
              const [cx, cy] = px(J.conduction);
              const [dx, dy] = px(J.displacement);
              const [tx, ty] = px(J.total);
              // Ergänzungslinien des Parallelogramms
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = colors.fg3;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(tx, ty);
              ctx.moveTo(dx, dy);
              ctx.lineTo(tx, ty);
              ctx.stroke();
              ctx.setLineDash([]);
              // Verlustwinkel θ zwischen jωδE und der imaginären Achse
              if (theta > 0.01) {
                const ra = Math.min(48, R * 0.35);
                ctx.strokeStyle = colors.fg2;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(ox, oy, ra, -Math.PI / 2, -Math.PI / 2 + theta);
                ctx.stroke();
                const am = -Math.PI / 2 + theta / 2;
                drawLabel(ctx, "θ", ox + (ra + 10) * Math.cos(am), oy + (ra + 10) * Math.sin(am), colors, { align: "center", size: 14 });
              }
              drawArrow(ctx, ox, oy, cx, cy, colors.series[3], 2.5);
              drawArrow(ctx, ox, oy, dx, dy, colors.series[0], 2.5);
              drawArrow(ctx, ox, oy, tx, ty, colors.fg, 2.5);
              drawLabel(ctx, "σE", Math.min(cx, w - 30), cy + 16, colors, { color: colors.series[3], align: "center", bold: true });
              drawLabel(ctx, "jωεE", dx - 6, (oy + dy) / 2, colors, { color: colors.series[0], bold: true, align: "right", size: 12 });
              drawLabel(ctx, "jωδE = ∇×H", Math.min(tx + 6, w - 96), Math.max(ty - 12, 28), colors, { bold: true });
            }}
          />
          <Legend
            items={[
              { label: "σE: Leitungsstromdichte (2.16)", color: COND },
              { label: "jωεE: Verschiebungsstromdichte", color: DISP },
              { label: "Summe jωδE (normiert)", color: "var(--fg)" },
            ]}
          />
        </div>
        <Plot
          height={300}
          ariaLabel="Verlustfaktor tan theta über der Frequenz, doppelt logarithmisch, mit Kupfer als Vergleich"
          x={{ domain: [1, 1e18], log: true, label: "f in Hz", ticks: [1, 1e3, 1e6, 1e9, 1e12, 1e15, 1e18], tickFormat: decadeLabel }}
          y={{ domain: [1e-6, 1e18], log: true, label: "tan θ = σ/(ωε)", ticks: [1e-6, 1, 1e6, 1e12, 1e18], tickFormat: decadeLabel }}
          series={[
            { fn: (fv) => lossTangent(eps, sigma, TAU * fv), color: "var(--c-7)", label: "gewähltes Medium", width: 2.5 },
            { fn: (fv) => lossTangent(EPS0, cu.sigma, TAU * fv), color: "var(--fg-3)", dash: "5 4", label: "Kupfer (ε = ε₀)" },
          ]}
          hlines={[{ at: 1, label: "tan θ = 1" }]}
          vlines={fCross >= 1 && fCross <= 1e18 ? [{ at: fCross, label: "σ = ωε" }] : []}
          markers={[{ x: f, y: tanT, color: "var(--c-7)" }]}
          hoverFormatX={(v) => fmtSI(v, "Hz")}
          hoverFormatY={(v) => fmt(v, 3)}
          legend
        >
          {({ sx, sy }) => (
            <g pointerEvents="none">
              <text x={sx(3)} y={sy(1) - 8} fontSize={12} style={{ fill: "var(--fg-2)" }}>
                Leitungsstrom überwiegt
              </text>
              <text x={sx(3)} y={sy(1) + 18} fontSize={12} style={{ fill: "var(--fg-2)" }}>
                Verschiebungsstrom überwiegt
              </text>
            </g>
          )}
        </Plot>
      </div>

      <Controls cols={3}>
        <Slider label={<span>Leitfähigkeit <M>{String.raw`\sigma`}</M></span>} value={sigma} onChange={setSigma} min={1e-6} max={1e8} log format={(v) => `${fmt(v, 3)} S/m`} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={80} step={0.5} format={(v) => fmt(v, 3)} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={1} max={1e18} log format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            setSigma(cu.sigma);
            setEr(1);
          }}
        >
          Kupfer (σ = 59,1 MS/m, ε = ε₀)
        </Button>
        <Button
          onClick={() => {
            setSigma(1e-2);
            setEr(10);
            setF(1e8);
          }}
        >
          Ausgangswerte
        </Button>
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\tan\theta = \sigma/(\omega\varepsilon)`}</M>, value: fmt(tanT, 3) },
          { label: <M>{String.raw`\theta`}</M>, value: fmtDeg(rad2deg(theta), 2) },
          { label: <M>{String.raw`\varepsilon'/\varepsilon_0`}</M>, value: fmt(delta.re / EPS0, 4) },
          { label: <M>{String.raw`\varepsilon''/\varepsilon_0 = \sigma/(\omega\varepsilon_0)`}</M>, value: fmt(-delta.im / EPS0, 4) },
          { label: <span>f mit σ = ωε</span>, value: fmtSI(fCross, "Hz") },
        ]}
      />
    </div>
  );
}
