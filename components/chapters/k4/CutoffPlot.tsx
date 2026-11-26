"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { C0 } from "@/lib/constants";
import { fmt, fmtSI } from "@/lib/format";
import { cutoffFrequency, cutoffWavelength, guideWavelength } from "./physics";

const COLORS = ["var(--fg-2)", "var(--c-3)", "var(--c-4)", "var(--c-5)", "var(--c-7)"];
const F_MAX = 50e9;

/**
 * Bild 7: Hochpass-Verhalten der Parallelplattenleitung (Vakuum).
 * f_G,m = mc/(2d) (4.8), λ_G,m = 2d/m (4.9), λ_H,m = λ0/√(1 − (λ0/λ_G,m)²) (4.11);
 * Grundmodus TEM mit Grenzfrequenz 0 Hz (Folie 49): λ_H = λ0.
 */
export function CutoffPlot() {
  const [dmm, setDmm] = useState(15);
  const [fGHz, setFGHz] = useState(25);
  const d = dmm * 1e-3;
  const f = fGHz * 1e9;

  const modes = [1, 2, 3, 4];
  const ratio = (m: number) => (fx: number) => {
    const lambda0 = C0 / (fx * 1e9);
    if (m === 0) return 1;
    return guideWavelength(lambda0, cutoffWavelength(m, d)) / lambda0;
  };
  const above = modes.filter((m) => f > cutoffFrequency(m, d));
  const list = ["TEM", ...above.map((m) => `TE${m}, TM${m}`)].join(" · ");

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        legend={false}
        ariaLabel="Hohlleiterwellenlänge bezogen auf die freie Wellenlänge über der Frequenz für die Moden der Parallelplattenleitung"
        x={{ domain: [0, F_MAX / 1e9], label: "f in GHz" }}
        y={{ domain: [0, 4], label: "λ_H,m / λ₀" }}
        series={[0, ...modes].map((m) => ({
          fn: ratio(m),
          color: COLORS[m],
          label: m === 0 ? "TEM (m = 0)" : `m = ${m}`,
          dash: m === 0 ? "6 4" : undefined,
          samples: 800,
        }))}
        vlines={[
          ...modes
            .map((m) => cutoffFrequency(m, d) / 1e9)
            .filter((fg) => fg < F_MAX / 1e9)
            .map((fg, i) => ({ at: fg, color: COLORS[i + 1], label: `f_G,${i + 1}` })),
          { at: fGHz, color: "var(--fg)", dash: "none" },
        ]}
        markers={[0, ...modes]
          .map((m) => ({ x: fGHz, y: ratio(m)(fGHz), color: COLORS[m] }))
          .filter((mk) => isFinite(mk.y) && mk.y <= 4)}
        hoverFormatX={(v) => `${fmt(v, 3)} GHz`}
        hoverFormatY={(v) => fmt(v, 3)}
      />
      <Legend
        items={[0, ...modes].map((m) => ({
          label: m === 0 ? "TEM (m = 0)" : `m = ${m} (TE${m}, TM${m})`,
          color: COLORS[m],
          dash: m === 0,
        }))}
      />
      <Controls cols={2}>
        <Slider label="Plattenabstand d" value={dmm} onChange={setDmm} min={3} max={40} step={0.5} format={(v) => `${fmt(v, 3)} mm`} />
        <Slider label="Frequenz f" value={fGHz} onChange={setFGHz} min={0.5} max={50} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`f_{G,1} = c/(2d)`}</M>, value: fmtSI(cutoffFrequency(1, d), "Hz") },
          { label: <M>{String.raw`\lambda_{G,1} = 2d`}</M>, value: fmtSI(cutoffWavelength(1, d), "m") },
          { label: <M>{String.raw`\lambda_0 = c/f`}</M>, value: fmtSI(C0 / f, "m") },
          { label: "ausbreitungsfähig", value: list },
        ]}
      />
    </div>
  );
}
