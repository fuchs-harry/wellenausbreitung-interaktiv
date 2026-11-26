"use client";

import { useState } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { SIGMA } from "@/lib/constants";
import { alphaTE10, lambdaFree, lambdaH, lossTermsTE10, NP_TO_DB, skinDepth, surfaceResistance, XBAND } from "./physics";

const METALS = {
  Cu: { label: "Cu", sigma: SIGMA.Cu },
  Ag: { label: "Ag", sigma: SIGMA.Ag },
  Al: { label: "Al", sigma: SIGMA.Al },
  exam: { label: "σ = 5,7·10⁷ S/m", sigma: 5.7e7 },
} as const;
type MetalKey = keyof typeof METALS;

const A2 = 50.8e-3; // a = 2″ (S. 131)
const GUIDES = {
  xband: { f: [6, 20] as [number, number], y: 0.4, list: [{ a: XBAND.a, b: XBAND.b, label: "X-Band", color: "var(--c-1)" }] },
  slide: {
    f: [0, 25] as [number, number],
    y: 0.2,
    list: [
      { a: A2, b: A2 / 10, label: "b/a = 1/10", color: "var(--c-1)" },
      { a: A2, b: A2 / 2, label: "b/a = 1/2", color: "var(--c-2)" },
      { a: A2, b: A2, label: "b/a = 1", color: "var(--c-3)" },
    ],
  },
} as const;
type GuideKey = keyof typeof GUIDES;

export function Attenuation() {
  const [guide, setGuide] = useState<GuideKey>("xband");
  const [metal, setMetal] = useState<MetalKey>("Cu");
  const [f, setF] = useState(10e9);
  const G = GUIDES[guide];
  const sigma = METALS[metal].sigma;
  // ℝ_M(f) from Gl. (5.11) with d from Gl. (3.21); α from Gl. (6.12), converted to dB/m
  const alphaDb = (fHz: number, a: number, b: number) => alphaTE10(fHz, a, b, surfaceResistance(fHz, sigma)) * NP_TO_DB;

  const series: Series[] = G.list.map((gd) => ({ fn: (x: number) => alphaDb(x * 1e9, gd.a, gd.b), color: gd.color, label: gd.label, samples: 700 }));
  const g0 = G.list[0];
  const lamH = lambdaH(lambdaFree(f), 2 * g0.a);
  const terms = isFinite(lamH) ? lossTermsTE10(g0.a, g0.b, lamH) : null;
  const tSum = terms ? terms.hxBroad + terms.hzBroad + terms.hzSide : NaN;
  const aNp = alphaTE10(f, g0.a, g0.b, surfaceResistance(f, sigma));

  // location of the minimum (scan)
  let fMin = NaN;
  let aMin = Infinity;
  for (let i = 0; i <= 600; i++) {
    const x = G.f[0] + ((G.f[1] - G.f[0]) * i) / 600;
    const v = alphaDb(x * 1e9, g0.a, g0.b);
    if (isFinite(v) && v < aMin) {
      aMin = v;
      fMin = x;
    }
  }

  const pct = (v: number) => (terms ? `${fmt((100 * v) / tSum, 3)} %` : "–");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label="Hohlleiter"
          value={guide}
          onChange={(k) => {
            setGuide(k);
            setF(10e9);
          }}
          options={[
            { value: "xband", label: "X-Band 22,86 × 10,16 mm" },
            { value: "slide", label: "Folie S. 131: a = 2″" },
          ]}
        />
        <Segmented label="Wandmetall" value={metal} onChange={setMetal} options={(Object.keys(METALS) as MetalKey[]).map((k) => ({ value: k, label: METALS[k].label }))} />
      </div>
      <Plot
        height={300}
        x={{ domain: G.f, label: "f in GHz" }}
        y={{ domain: [0, G.y], label: "α in dB/m" }}
        series={series}
        vlines={[{ at: f / 1e9, color: "var(--fg-3)" }]}
        markers={G.list.map((gd) => ({ x: f / 1e9, y: alphaDb(f, gd.a, gd.b), color: gd.color }))}
        hoverFormatX={(x) => `${fmt(x, 3)} GHz`}
        hoverFormatY={(y) => `${fmt(y, 3)} dB/m`}
        legendPosition="top-right"
        ariaLabel="Dämpfungskoeffizient der TE10-Welle über der Frequenz nach der Power Loss Method"
      />
      <Controls cols={1}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={Math.max(G.f[0], 1) * 1e9} max={G.f[1] * 1e9} step={0.02e9} format={(x) => fmtSI(x, "Hz")} />
      </Controls>
      {guide === "xband" ? (
        <Readout
          items={[
            { label: <M>{String.raw`d`}</M>, value: fmtSI(skinDepth(f, sigma), "m") },
            { label: <M>{String.raw`\mathbb R_\mathrm{M} = 1/(\sigma d)`}</M>, value: fmtSI(surfaceResistance(f, sigma), "Ω") },
            { label: <M>{String.raw`\alpha`}</M>, value: isFinite(aNp) ? `${fmt(aNp, 3)} Np/m = ${fmt(aNp * NP_TO_DB, 3)} dB/m` : "unterhalb fG" },
            { label: <M>{String.raw`P(10\,\mathrm m)/P_0 = \e^{-2\alpha\cdot 10\,\mathrm m}`}</M>, value: isFinite(aNp) ? fmt(Math.exp(-2 * aNp * 10), 3) : "–" },
            { label: "Breitseiten, Hx", value: pct(terms?.hxBroad ?? NaN) },
            { label: "Breitseiten, Hz", value: pct(terms?.hzBroad ?? NaN) },
            { label: "Schmalseiten, Hz", value: pct(terms?.hzSide ?? NaN) },
            { label: "Minimum", value: `${fmt(aMin, 3)} dB/m bei ${fmt(fMin, 3)} GHz` },
          ]}
        />
      ) : (
        <Readout
          items={G.list.map((gd) => {
            const v = alphaDb(f, gd.a, gd.b);
            return { label: gd.label, value: isFinite(v) ? `${fmt(v, 3)} dB/m` : "unterhalb fG", color: gd.color };
          })}
        />
      )}
    </div>
  );
}
