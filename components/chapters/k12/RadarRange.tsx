"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI, superscript } from "@/lib/format";
import {
  dbwToW,
  dishAe,
  fromDb,
  gainFromAe,
  lambdaOf,
  peFixedGains,
  pnThermal,
  radarRangeFor,
  radarRatio,
  sigmaMoon,
  sigmaRetro,
  toDb,
  wToDbw,
} from "./physics";

type Key = "flug" | "mond" | "katze";
type Preset = {
  label: string;
  f: number;
  psDbw: number;
  gain: { dbi: number } | { D: number; w: number };
  sigma: { m2: number } | { A: number; w: number };
  T: number;
  B: number;
  snr: number;
  loss: number; // Zuleitungsverluste gesamt in dB
  d0: number;
  dDom: [number, number];
  yDom: [number, number];
};

const PRESETS: Record<Key, Preset> = {
  // Übung Bsp. 26 / Fragenkatalog: Primär-Radar
  flug: {
    label: "Flughafenradar (Ü 26)",
    f: 2.8e9, psDbw: 44, gain: { dbi: 40 }, sigma: { m2: 100 },
    T: 160, B: 200e6, snr: 13, loss: 0, d0: 100e3, dDom: [1e3, 1e6], yDom: [-170, 30],
  },
  // Übung Bsp. 21: Mond als passiver Reflektor, 7-m-Spiegel w = 0,7, σ = D_M²π/4 · r
  mond: {
    label: "Mond (Ü 21)",
    f: 1.5e9, psDbw: wToDbw(613), gain: { D: 7, w: 0.7 }, sigma: { m2: sigmaMoon(3476e3, 0.065) },
    T: 190, B: 100, snr: 20, loss: 0, d0: 3.8e8, dDom: [1e7, 1e10], yDom: [-240, -40],
  },
  // Übung Bsp. 22: Retroreflektor A = 2 m², w = 0,6; Radar Ø 2 m, w = 0,7; Kabel 2 × 2 dB
  katze: {
    label: "Katzenauge (Ü 22)",
    f: 1.5e9, psDbw: wToDbw(6430), gain: { D: 2, w: 0.7 }, sigma: { A: 2, w: 0.6 },
    T: 1000, B: 10e6, snr: 20, loss: 4, d0: 30e3, dDom: [1e3, 1e6], yDom: [-190, 30],
  },
};

function fmtDist(v: number) {
  if (v < 1e3) return `${fmt(v, 3)} m`;
  if (v < 1e6 + 1) return `${fmt(v / 1e3, 3)} km`;
  const e = Math.floor(Math.log10(v) + 1e-9);
  const m = v / 10 ** e;
  return Math.abs(m - 1) < 1e-3 ? `10${superscript(e)} m` : `${fmt(m, 3)}·10${superscript(e)} m`;
}

/** Radargleichung (12.17) über der Entfernung im Vergleich zur Einwegverbindung (12.6). */
export function RadarRange() {
  const [key, setKey] = useState<Key>("flug");
  const p = PRESETS[key];
  const [psDbw, setPsDbw] = useState(p.psDbw);
  const [f, setF] = useState(p.f);

  const choose = (k: Key) => {
    setKey(k);
    setPsDbw(PRESETS[k].psDbw);
    setF(PRESETS[k].f);
  };

  const lam = lambdaOf(f);
  // Gewinn: fest (dBi) oder aus Spiegelfläche nach Gl. (12.5) mit A_e = w·D²π/4
  const G = "dbi" in p.gain ? fromDb(p.gain.dbi) : gainFromAe(dishAe(p.gain.D, p.gain.w), lam);
  // σ: fest oder Katzenauge nach Gl. (12.18) mit wirksamer Fläche A·w (Übung 22)
  const sigma = "m2" in p.sigma ? p.sigma.m2 : sigmaRetro(p.sigma.A * p.sigma.w, lam);
  const a = fromDb(-p.loss);
  const ps = dbwToW(psDbw);

  const peRadarDbw = (d: number) => wToDbw(ps * a * radarRatio(sigma, G, lam, d)); // Gl. (12.17)
  const peOneWayDbw = (d: number) => wToDbw(a * peFixedGains(ps, G, G, lam, d)); // Gl. (12.6)
  const pn = wToDbw(pnThermal(p.T, p.B)); // Gl. (12.12)
  const peMin = pn + p.snr; // S. 247
  const dMax = radarRangeFor(dbwToW(peMin) / (ps * a), sigma, G, lam);
  const pe0 = peRadarDbw(p.d0);
  const psNeed = psDbw + (peMin - pe0);

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        value={key}
        onChange={choose}
        options={(Object.keys(PRESETS) as Key[]).map((k) => ({ value: k, label: PRESETS[k].label }))}
      />
      <Plot
        height={320}
        ariaLabel="Empfangsleistung in dBW über der Entfernung: Radar mit eins durch d hoch vier im Vergleich zur Einwegverbindung mit eins durch d Quadrat, dazu Rauschleistung und minimale Empfangsleistung"
        x={{ domain: p.dDom, label: "Entfernung d", log: true, tickFormat: fmtDist }}
        y={{ domain: p.yDom, label: "Pₑ in dBW" }}
        series={[
          { fn: peRadarDbw, color: "var(--c-1)", label: "Radar (12.17) ∝ 1/d⁴" },
          { fn: peOneWayDbw, color: "var(--c-2)", label: "Einweg (12.6) ∝ 1/d²", dash: "6 4" },
        ]}
        hlines={[
          { at: peMin, color: "var(--c-8)", label: "Pₑ,min = Pₙ + SNR_min", dash: "5 3" },
          { at: pn, color: "var(--fg-3)", label: "Pₙ = k_B T B" },
        ]}
        vlines={dMax > p.dDom[0] && dMax < p.dDom[1] ? [{ at: dMax, color: "var(--c-8)", label: "d_max" }] : []}
        markers={[{ x: p.d0, y: pe0, color: "var(--c-1)", label: `d₀: ${fmtFixed(pe0, 1)} dBW` }]}
        hoverFormatX={fmtDist}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dBW`}
      />
      <Controls>
        <Slider
          label={<>Sendeleistung <M>{String.raw`P_s`}</M></>}
          value={psDbw}
          onChange={setPsDbw}
          min={p.psDbw - 40}
          max={p.psDbw + 30}
          step={0.1}
          format={(v) => `${fmtFixed(v, 1)} dBW = ${fmtSI(dbwToW(v), "W")}`}
        />
        <Slider label="Frequenz f" value={f} onChange={setF} min={0.5e9} max={30e9} log format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`G_s = G_e`}</M>, value: `${fmtFixed(toDb(G), 1)} dBi` },
          { label: <M>{String.raw`\sigma`}</M>, value: `${fmt(sigma, 4)} m²` },
          { label: <M>{String.raw`P_n`}</M>, value: `${fmtFixed(pn, 1)} dBW` },
          { label: <M>{String.raw`P_e(d_0)`}</M>, value: `${fmtFixed(pe0, 1)} dBW (d₀ = ${fmtDist(p.d0)})`, color: "var(--c-1)" },
          { label: <>SNR bei d₀</>, value: `${fmtFixed(pe0 - pn, 1)} dB` },
          { label: <M>{String.raw`d_{\max}`}</M>, value: fmtDist(dMax), color: "var(--c-8)" },
          { label: <>nötige Pₛ bei d₀</>, value: `${fmtFixed(psNeed, 1)} dBW = ${fmtSI(dbwToW(psNeed), "W")}` },
        ]}
      />
    </div>
  );
}
