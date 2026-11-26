"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { clamp, db10 } from "@/lib/math";
import { alphaD, alphaL, powerAt, roughFactor, skinDepth, UE14 } from "./physics";

const F_DOM: [number, number] = [0.01, 100]; // GHz
const WH = UE14.w / UE14.h; // w/h = 2 wie in Übung 14 (konstanter Wellenwiderstand Z_W = 50 Ω)

/** Leiter- und dielektrische Dämpfung über der Frequenz, Leitung aus Übung 14 */
export function LossViz() {
  const [tanD, setTanD] = useState(UE14.tanD);
  const [delta, setDelta] = useState(0); // m
  const [h, setH] = useState(UE14.h);
  const [f, setF] = useState(1.68); // GHz
  const w = WH * h;

  const aL = (fg: number) => alphaL(fg * 1e9, UE14.sigma, UE14.zW, w);
  const aLr = (fg: number) => aL(fg) * roughFactor(delta, skinDepth(fg * 1e9, UE14.sigma));
  const aD = (fg: number) => alphaD(fg * 1e9, tanD, UE14.er, UE14.epsEff);
  const aTot = (fg: number) => aLr(fg) + aD(fg);

  // frequency where conductor and dielectric loss are equal (bisection on log f)
  let lo = Math.log10(F_DOM[0]);
  let hi = Math.log10(F_DOM[1]);
  const g = (lf: number) => aLr(10 ** lf) - aD(10 ** lf);
  let fx = NaN;
  if (g(lo) > 0 && g(hi) < 0) {
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (g(mid) > 0) lo = mid;
      else hi = mid;
    }
    fx = 10 ** lo;
  }

  const a = aTot(f);
  const pr = powerAt(1, a, 2 * UE14.len);

  return (
    <div className="flex flex-col gap-3">
      <Plot
        height={340}
        x={{ domain: F_DOM, log: true, label: "f in GHz", ticks: [0.01, 0.1, 1, 10, 100], tickFormat: (v) => fmt(v, 2) }}
        y={{ domain: [1e-4, 100], log: true, label: "α in 1/m", tickFormat: (v) => fmt(v, 2) }}
        series={[
          { fn: aL, color: "var(--c-1)", label: "αL ∝ √f", dash: delta > 0 ? "6 4" : undefined },
          ...(delta > 0 ? [{ fn: aLr, color: "var(--c-1)", label: "α′L mit Rauhtiefe" }] : []),
          { fn: aD, color: "var(--c-2)", label: "αD ∝ f" },
          { fn: aTot, color: "var(--c-3)", label: "α = αL + αD", width: 2.6 },
        ]}
        vlines={[
          { at: f, color: "var(--fg-3)" },
          ...(isFinite(fx) ? [{ at: fx, label: "αL = αD", color: "var(--c-4)" }] : []),
        ]}
        markers={[
          { x: f, y: aLr(f), color: "var(--c-1)" },
          { x: f, y: aD(f), color: "var(--c-2)" },
          { x: f, y: a, color: "var(--c-3)" },
        ]}
        hoverFormatX={(v) => fmtSI(v * 1e9, "Hz")}
        hoverFormatY={(v) => `${fmt(v, 3)} 1/m`}
        onPointerData={(x) => setF(clamp(x, F_DOM[0], F_DOM[1]))}
        legendPosition="bottom-right"
        ariaLabel="Leiterdämpfung, dielektrische Dämpfung und Gesamtdämpfung der Mikrostreifenleitung aus Übung 14 über der Frequenz"
      />
      <Controls>
        <Slider label={<>Verlustfaktor <M>{String.raw`\tan\delta`}</M></>} value={tanD} onChange={setTanD} min={1e-4} max={0.03} log format={(v) => fmt(v, 3)} />
        <Slider label={<>Rauhtiefe <M>\Delta</M> (RMS)</>} value={delta} onChange={setDelta} min={0} max={5e-6} step={0.1e-6} format={(v) => (v === 0 ? "0 (glatt)" : fmtSI(v, "m", 2))} />
        <Slider label={<>Substratdicke h (w = 2h, also <M>{String.raw`Z_W = 50\,\Omega`}</M> fest)</>} value={h} onChange={setH} min={0.2e-3} max={3.2e-3} step={0.05e-3} format={(v) => fmtSI(v, "m")} />
        <Slider label="Frequenz f (oder im Diagramm ziehen)" value={f} onChange={setF} min={F_DOM[0]} max={F_DOM[1]} log format={(v) => fmtSI(v * 1e9, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: delta > 0 ? <M>{String.raw`\alpha'_L`}</M> : <M>{String.raw`\alpha_L`}</M>, value: `${fmt(aLr(f), 3)} 1/m`, color: "var(--c-1)" },
          { label: <M>{String.raw`\alpha_D`}</M>, value: `${fmt(aD(f), 3)} 1/m`, color: "var(--c-2)" },
          { label: <M>{String.raw`d_1`}</M>, value: fmtSI(skinDepth(f * 1e9, UE14.sigma), "m") },
          { label: <M>{String.raw`\alpha`}</M>, value: `${fmt(a, 3)} 1/m`, color: "var(--c-3)" },
          { label: <M>{String.raw`P/P_0 = \e^{-2\alpha\cdot 0{,}6\,\mathrm{m}}`}</M>, value: `${fmt(pr, 3)} (${fmt(db10(pr), 3)} dB)` },
          { label: <>Gleichstand <M>{String.raw`\alpha_L = \alpha_D`}</M></>, value: isFinite(fx) ? fmtSI(fx * 1e9, "Hz") : "außerhalb" },
        ]}
      />
    </div>
  );
}
