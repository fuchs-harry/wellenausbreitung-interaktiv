"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { MU0, SIGMA, skinDepth, wireR0PerLength, wireRPerLength, wireRatio } from "./physics";
import { decadeTicks, fmtHz, fmtLen, r2 } from "./util";

const F_DOMAIN: [number, number] = [1e2, 1e10];
const Y_DOMAIN: [number, number] = [0.1, 1e4];

/** Abb. 7: Widerstand eines runden Drahtes – Gleichstromwert R0 und Grenzfall (5.12) für a ≫ d1. */
export function WireResistance() {
  const [mat, setMat] = useState<"Cu" | "Al">("Cu");
  const [a, setA] = useState(1e-3);
  const [f, setF] = useState(1e5);
  const sigma = SIGMA[mat];

  const ratio = (fv: number) => wireRatio(a, skinDepth(fv, sigma)); // (5.12): R/R0 = a/(2d1)
  const d1 = skinDepth(f, sigma);
  // Schnittpunkt der Grenzfälle: a/(2d1) = 1  ⇔  d1 = a/2
  const fCross = 2 / (2 * Math.PI * MU0 * sigma * (a / 2) ** 2);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        ariaLabel="Verhältnis R zu R0 eines runden Drahtes über der Frequenz: Gleichstromwert und Hochfrequenz-Grenzfall"
        x={{ domain: F_DOMAIN, log: true, label: "f", ticks: decadeTicks(F_DOMAIN[0], F_DOMAIN[1], 5), tickFormat: fmtHz }}
        y={{ domain: Y_DOMAIN, log: true, label: "R / R₀", tickFormat: (v) => fmt(v, 2) }}
        series={[
          { fn: ratio, color: "var(--c-1)", label: "(5.12): R/R₀ = a/(2d₁)" },
          { fn: () => 1, color: "var(--c-2)", label: "Gleichstrom: R = R₀", dash: "6 4" },
        ]}
        markers={[{ x: f, y: Math.max(1, ratio(f)), color: "var(--c-1)" }]}
        hoverFormatX={fmtHz}
        hoverFormatY={(v) => fmt(v, 3)}
        under={({ sx, h }) => {
          const xc = r2(Math.max(0, Math.min(sx(F_DOMAIN[1]), sx(fCross))));
          return (
            <g>
              <rect x={0} y={0} width={xc} height={r2(h)} style={{ fill: "var(--surface-2)" }} />
              {xc > 90 && (
                <text x={r2(xc - 6)} y={16} fontSize={11} textAnchor="end" style={{ fill: "var(--fg-3)" }}>
                  a ≲ 2d₁: Übergang → Abb. 5.4
                </text>
              )}
            </g>
          );
        }}
      />
      <Controls cols={3}>
        <Segmented
          label="Material"
          value={mat}
          onChange={setMat}
          options={[
            { value: "Cu", label: "Kupfer" },
            { value: "Al", label: "Aluminium" },
          ]}
        />
        <Slider label="Drahtradius a" value={a} onChange={setA} min={2e-5} max={5e-3} log format={(v) => fmtLen(v)} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={F_DOMAIN[0]} max={F_DOMAIN[1]} log format={fmtHz} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`d_1`}</M>, value: fmtLen(d1) },
          { label: <M>{String.raw`a/d_1`}</M>, value: fmt(a / d1, 3) },
          { label: <M>{String.raw`R/R_0 = a/(2d_1)`}</M>, value: a / d1 > 2 ? fmt(ratio(f), 3) : "– (a ≫ d₁ verletzt)" },
          { label: <M>{String.raw`R_0/l = 1/(\sigma_1 a^2\pi)`}</M>, value: fmtSI(wireR0PerLength(a, sigma), "Ω/m", 3) },
          { label: <M>{String.raw`R/l = X/l`}</M>, value: a / d1 > 2 ? fmtSI(wireRPerLength(f, a, sigma), "Ω/m", 3) : "–" },
          { label: "Schnittpunkt der Grenzfälle", value: fmtSI(fCross, "Hz", 3) },
        ]}
      />
    </div>
  );
}
