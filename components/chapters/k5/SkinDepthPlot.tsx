"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmtSI } from "@/lib/format";
import { EPS0, ERDBODEN, SIGMA, lossFactor, omega, skinDepth, surfaceResistance } from "./physics";
import { decadeTicks, fmtHz, fmtLen } from "./util";

const F_DOMAIN: [number, number] = [1e3, 1e11];
const Y_DOMAIN: [number, number] = [1e-7, 1e3];

const MATERIALS = [
  { name: "Silber", sigma: SIGMA.Ag, color: "var(--c-1)" },
  { name: "Kupfer", sigma: SIGMA.Cu, color: "var(--c-2)" },
  { name: "Gold", sigma: SIGMA.Au, color: "var(--c-3)" },
  { name: "Aluminium", sigma: SIGMA.Al, color: "var(--c-4)" },
] as const;

/** Abb. 6: Eindringtiefe d1 = √(2/(ωµ0σ1)) über der Frequenz (S. 57 bzw. (3.21)). */
export function SkinDepthPlot() {
  const [f, setF] = useState(1e8);

  // Erdboden nur dort zeichnen, wo er ein Quasileiter ist (s ≥ 1)
  const ground = (fv: number) =>
    lossFactor(ERDBODEN.sigma, ERDBODEN.epsR * EPS0, omega(fv)) >= 1 ? skinDepth(fv, ERDBODEN.sigma) : NaN;

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={320}
        ariaLabel="Eindringtiefe über der Frequenz für Silber, Kupfer, Gold, Aluminium und trockenen Erdboden"
        x={{ domain: F_DOMAIN, log: true, label: "f", ticks: decadeTicks(F_DOMAIN[0], F_DOMAIN[1], 5), tickFormat: fmtHz }}
        y={{ domain: Y_DOMAIN, log: true, label: "d₁", ticks: decadeTicks(Y_DOMAIN[0], Y_DOMAIN[1], 6), tickFormat: (v) => fmtSI(v, "m", 2) }}
        series={[
          ...MATERIALS.map((m) => ({ fn: (fv: number) => skinDepth(fv, m.sigma), color: m.color, label: m.name })),
          { fn: ground, color: "var(--c-5)", label: "Erdboden (s ≥ 1)", dash: "6 4" },
        ]}
        vlines={[{ at: f, color: "var(--fg-3)" }]}
        markers={[
          { x: 5e9, y: 0.9e-6, color: "var(--fg)", r: 3.5, label: "0,9 µm" },
          { x: 1e8, y: 6e-6, color: "var(--fg)", r: 3.5, label: "6 µm" },
        ]}
        hoverFormatX={fmtHz}
        hoverFormatY={(v) => fmtLen(v)}
      />
      <p className="text-xs text-fg-3">
        Schwarze Punkte: handschriftliche Abschätzung für Kupfer auf der Folie zu (3.21) („5 GHz: 0,9 µm“, „100 MHz: 6 µm“).
        Leitfähigkeiten der Metalle von der Kapitel-2-Folie, Erdboden: σ = 1,5 mS/m, εr = 7 (Fragenkatalog).
      </p>
      <Slider label="Frequenz f" value={f} onChange={setF} min={F_DOMAIN[0]} max={F_DOMAIN[1]} log format={fmtHz} />
      <Readout
        items={[
          ...MATERIALS.map((m) => {
            const d = skinDepth(f, m.sigma);
            return {
              label: m.name,
              value: `d₁ = ${fmtLen(d)}, ℝ□ = ${fmtSI(surfaceResistance(m.sigma, d), "Ω", 3)}`,
              color: m.color,
            };
          }),
          {
            label: "Erdboden",
            value: isFinite(ground(f)) ? `d₁ = ${fmtLen(ground(f))}` : "kein Quasileiter (s < 1)",
            color: "var(--c-5)",
          },
          { label: <M>{String.raw`\omega`}</M>, value: fmtSI(omega(f), "s⁻¹", 3) },
        ]}
      />
    </div>
  );
}
