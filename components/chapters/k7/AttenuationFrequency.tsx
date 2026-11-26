"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { LogSlider } from "./LogSlider";
import { fmt, fmtExp, fmtSI } from "@/lib/format";
import {
  attenuation,
  capacitancePerLength,
  conductancePerLength,
  inductancePerLength,
  LineParams,
  npToDb,
  ratioForZ,
  resistancePerLength,
  skinDepth,
  surfaceResistance,
} from "./physics";

// Prüfungsbeispiel (Fragenkatalog, BSP 13): Z_L = 50 Ω, r_a = 7,3 mm, εr = 2,35, σ = 5,7·10⁷ S/m, tan θ_ε = 0,001, f = 8 GHz
const ZL = 50;
const ER = 2.35;
const SIGMA = 5.7e7;
const X = ratioForZ(ZL, ER); // Gl. (7.12) nach r_a/r_i aufgelöst
const DEF = { f: 8e9, tan: 1e-3, ra: 7.3 };
const F_MIN = 1e6;
const F_MAX = 2e10;

function lineAt(f: number, ra: number, tan: number): LineParams & { w: number } {
  const w = 2 * Math.PI * f;
  const raM = ra * 1e-3;
  const riM = raM / X;
  const Cp = capacitancePerLength(X, ER); // Gl. (7.11)
  return {
    w,
    L: inductancePerLength(X), // Gl. (7.10)
    C: Cp,
    R: resistancePerLength(w, SIGMA, riM, raM), // Gl. (7.13)
    G: conductancePerLength(w, Cp, tan), // Gl. (7.14)
  };
}

/** Fig. 7.3: α_R und α_G über der Frequenz, Gl. (7.13), (7.14), (7.15). */
export function AttenuationFrequency() {
  const [f0, setF0] = useState(DEF.f);
  const [tan, setTan] = useState(DEF.tan);
  const [ra, setRa] = useState(DEF.ra);

  const at = (f: number) => {
    const p = lineAt(f, ra, tan);
    return attenuation(p, p.w); // Gl. (7.15)
  };
  const p0 = lineAt(f0, ra, tan);
  const a0 = attenuation(p0, p0.w);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        x={{ domain: [F_MIN, F_MAX], log: true, label: "f", tickFormat: (f) => fmtSI(f, "Hz", 2) }}
        y={{ domain: [1e-4, 10], log: true, label: "Dämpfung in dB/m" }}
        series={[
          { fn: (f) => npToDb(at(f).alphaR), color: "var(--c-1)", label: "α_R (Leiter)" },
          { fn: (f) => npToDb(at(f).alphaG), color: "var(--c-2)", label: "α_G (Dielektrikum)" },
          { fn: (f) => npToDb(at(f).alpha), color: "var(--c-3)", dash: "6 4", width: 2.5, label: "α (7.15)" },
        ]}
        vlines={[{ at: f0, label: "f", color: "var(--fg-2)", dash: "2 3" }]}
        markers={[{ x: f0, y: npToDb(a0.alpha), color: "var(--c-3)", r: 4 }]}
        legendPosition="top-left"
        hoverFormatX={(f) => fmtSI(f, "Hz")}
        hoverFormatY={(a) => `${fmt(a, 3)} dB/m`}
        ariaLabel="Doppelt logarithmische Darstellung der Leiterdämpfung (steigt mit Wurzel f) und der dielektrischen Dämpfung (steigt proportional zu f) sowie deren Summe"
      />
      <Controls cols={3}>
        <LogSlider label="Frequenz f" value={f0} onChange={setF0} min={F_MIN} max={F_MAX} format={(v) => fmtSI(v, "Hz")} />
        <LogSlider label={<>Verlustwinkel <M>{String.raw`\tan\theta_\varepsilon`}</M></>} value={tan} onChange={setTan} min={1e-5} max={1e-2} format={(v) => fmtExp(v, 2)} />
        <Slider label={<>Außenradius <M>{String.raw`r_a`}</M></>} value={ra} onChange={setRa} min={1} max={20} step={0.1} format={(v) => `${fmt(v, 3)} mm`} />
      </Controls>
      <div>
        <Button
          onClick={() => {
            setF0(DEF.f);
            setTan(DEF.tan);
            setRa(DEF.ra);
          }}
        >Prüfungsbeispiel BSP 13 (8 GHz)</Button>
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`r_i = r_a/(r_a/r_i)`}</M>, value: `${fmt(ra / X, 4)} mm` },
          { label: <>Eindringtiefe <M>d</M></>, value: fmtSI(skinDepth(p0.w, SIGMA), "m") },
          { label: <M>{String.raw`\mathbb{R}_\square`}</M>, value: `${fmt(surfaceResistance(p0.w, SIGMA) * 1e3, 3)} mΩ` },
          { label: <M>{String.raw`R'`}</M>, value: `${fmt(p0.R, 3)} Ω/m` },
          { label: <M>{String.raw`G'`}</M>, value: `${fmt(p0.G * 1e3, 3)} mS/m` },
          { label: <M>{String.raw`\alpha_R`}</M>, value: `${fmt(npToDb(a0.alphaR), 3)} dB/m`, color: "var(--c-1)" },
          { label: <M>{String.raw`\alpha_G`}</M>, value: `${fmt(npToDb(a0.alphaG), 3)} dB/m`, color: "var(--c-2)" },
          { label: <M>{String.raw`\alpha`}</M>, value: `${fmt(npToDb(a0.alpha), 3)} dB/m`, color: "var(--c-3)" },
        ]}
      />
      <p className="text-xs text-fg-3">
        Geometrie für <M>{String.raw`Z_L = 50\,\Omega`}</M> bei <M>{String.raw`\varepsilon_r = 2{,}35`}</M>: <M>{String.raw`r_a/r_i`}</M> = {fmt(X, 4)} (fest);
        Leiter Kupfer mit <M>{String.raw`\sigma = 5{,}7\cdot 10^7\,\mathrm{S/m}`}</M>, <M>{String.raw`\mu_\mathrm{Leiter} = \mu_0`}</M>. Umrechnung 1 Np = 8,686 dB.
      </p>
    </div>
  );
}
