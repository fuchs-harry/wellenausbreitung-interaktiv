"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { C0 } from "@/lib/constants";
import { aeFromGain, fromDb, gainFromAe, lambdaOf, peFixedAreas, peFixedGains, peGainArea, toDb } from "./physics";

/** feste Entfernung für diese Abbildung */
const D = 10e3;

const fTick = (v: number) => fmtSI(v, "Hz", 3);

/**
 * P_e/P_s über der Frequenz für drei Annahmen:
 *   Gl. (12.6) feste Gewinne, Gl. (12.7) feste Flächen, Gl. (12.4) G_s und A_e fest.
 */
export function GainVsArea() {
  const [gDb, setGDb] = useState(30);
  const [area, setArea] = useState(1);
  const [f, setF] = useState(10e9);

  const G = fromDb(gDb);
  const lam = lambdaOf(f);
  const r6 = (fx: number) => toDb(peFixedGains(1, G, G, lambdaOf(fx), D)); // Gl. (12.6)
  const r7 = (fx: number) => toDb(peFixedAreas(1, area, area, lambdaOf(fx), D)); // Gl. (12.7)
  const r4 = toDb(peGainArea(1, G, area, D)); // Gl. (12.4)
  // Schnittpunkt: Gewinn G gehört genau zur Fläche A (Gl. 12.5) → λ² = 4πA/G
  const fCross = C0 / Math.sqrt((4 * Math.PI * area) / G);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={320}
        ariaLabel="Verhältnis Empfangs- zu Sendeleistung in dB über der Frequenz für feste Gewinne, feste Flächen und festen Sendegewinn mit fester Empfangsfläche"
        x={{ domain: [1e8, 1e11], label: "Frequenz f", log: true, tickFormat: fTick }}
        y={{ domain: [-140, 0], label: "Pₑ/Pₛ in dB" }}
        series={[
          { fn: r6, color: "var(--c-1)", label: "Gₛ, Gₑ fest (12.6)" },
          { fn: r7, color: "var(--c-2)", label: "Aₛ, Aₑ fest (12.7)" },
          { fn: () => r4, color: "var(--c-3)", label: "Gₛ, Aₑ fest (12.4)", dash: "6 4" },
        ]}
        vlines={[
          { at: f, color: "var(--fg-2)", dash: "2 3" },
          ...(fCross > 1e8 && fCross < 1e11 ? [{ at: fCross, color: "var(--fg-3)", label: "G = 4πA/λ²" }] : []),
        ]}
        markers={[
          { x: f, y: r6(f), color: "var(--c-1)" },
          { x: f, y: r7(f), color: "var(--c-2)" },
          { x: f, y: r4, color: "var(--c-3)" },
        ]}
        hoverFormatX={(v) => fmtSI(v, "Hz")}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dB`}
      />
      <Controls cols={3}>
        <Slider
          label={<>Gewinn <M>{String.raw`G_s = G_e`}</M></>}
          value={gDb}
          onChange={setGDb}
          min={0}
          max={50}
          step={0.5}
          format={(v) => `${fmtFixed(v, 1)} dBi`}
        />
        <Slider
          label={<>Fläche <M>{String.raw`A_s = A_e`}</M></>}
          value={area}
          onChange={setArea}
          min={0.01}
          max={10}
          log
          format={(v) => `${fmt(v, 3)} m²`}
        />
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e8} max={1e11} log format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <>Gewinn zu A (12.5)</>, value: `${fmtFixed(toDb(gainFromAe(area, lam)), 1)} dBi` },
          { label: <>Fläche zu G (12.5)</>, value: `${fmt(aeFromGain(G, lam), 3)} m²` },
          { label: "d (fest)", value: "10 km" },
          { label: "Gₛ, Gₑ fest", value: `${fmtFixed(r6(f), 1)} dB`, color: "var(--c-1)" },
          { label: "Aₛ, Aₑ fest", value: `${fmtFixed(r7(f), 1)} dB`, color: "var(--c-2)" },
          { label: "Gₛ, Aₑ fest", value: `${fmtFixed(r4, 1)} dB`, color: "var(--c-3)" },
          { label: "Schnittfrequenz", value: fmtSI(fCross, "Hz") },
        ]}
      />
    </div>
  );
}
