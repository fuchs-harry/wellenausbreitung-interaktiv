"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI, superscript } from "@/lib/format";
import { lambdaOf, lIso } from "./physics";

/** Entfernung lesbar: m / km / Zehnerpotenz */
function fmtDist(v: number) {
  if (v < 1e3) return `${fmt(v, 3)} m`;
  if (v < 1e6) return `${fmt(v / 1e3, 3)} km`;
  const e = Math.floor(Math.log10(v) + 1e-9);
  const m = v / 10 ** e;
  return Math.abs(m - 1) < 1e-3 ? `10${superscript(e)} m` : `${fmt(m, 3)}·10${superscript(e)} m`;
}

const PRESETS = [
  { label: "2,4 GHz · 5 km (S. 250)", f: 2.4e9, d: 5e3 },
  { label: "900 MHz · 4,7 km (urspr.)", f: 900e6, d: 4.7e3 },
  { label: "JWST: 25,9 GHz · 1,8·10⁹ m", f: 25.9e9, d: 1.8e9 },
];

/** Grundstreckendämpfung L_ISO über der Entfernung, Gl. (12.10). */
export function FreeSpaceLoss() {
  const [f, setF] = useState(2.4e9);
  const [d, setD] = useState(5e3);

  const lam = lambdaOf(f);
  const L = lIso(lam, d);
  const L2 = lIso(lam, 2 * d);
  const L10f = lIso(lambdaOf(10 * f), d);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={320}
        ariaLabel="Grundstreckendämpfung in dB über der Entfernung (logarithmisch) für die gewählte und die zehnfache Frequenz"
        x={{ domain: [1, 1e10], label: "Entfernung d", log: true, ticks: [1, 1e2, 1e4, 1e6, 1e8, 1e10], tickFormat: fmtDist }}
        y={{ domain: [0, 260], label: "L_ISO in dB" }}
        series={[
          { fn: (x) => lIso(lam, x), color: "var(--c-1)", label: `f = ${fmtSI(f, "Hz")}` },
          { fn: (x) => lIso(lambdaOf(10 * f), x), color: "var(--c-2)", label: "10·f", dash: "6 4" },
        ]}
        markers={[
          { x: d, y: L, color: "var(--c-1)", label: `${fmtFixed(L, 1)} dB` },
        ]}
        vlines={[{ at: d, color: "var(--fg-3)", dash: "2 3" }]}
        hoverFormatX={fmtDist}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dB`}
      />
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            active={Math.abs(p.f - f) / p.f < 1e-3 && Math.abs(p.d - d) / p.d < 1e-3}
            onClick={() => {
              setF(p.f);
              setD(p.d);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Controls>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e8} max={1e11} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label="Entfernung d" value={d} onChange={setD} min={1} max={1e10} log format={fmtDist} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`4\pi d/\lambda`}</M>, value: fmt((4 * Math.PI * d) / lam, 4) },
          { label: <M>{String.raw`L_\mathrm{ISO}(d)`}</M>, value: `${fmtFixed(L, 1)} dB`, color: "var(--c-1)" },
          { label: <M>{String.raw`L_\mathrm{ISO}(2d) - L_\mathrm{ISO}(d)`}</M>, value: `${fmtFixed(L2 - L, 2)} dB` },
          { label: <>bei 10·f</>, value: `${fmtFixed(L10f, 1)} dB`, color: "var(--c-2)" },
          { label: <>Zuwachs durch 10·f</>, value: `${fmtFixed(L10f - L, 2)} dB` },
        ]}
      />
    </div>
  );
}
