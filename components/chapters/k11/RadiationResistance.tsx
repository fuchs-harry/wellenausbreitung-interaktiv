"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { G_ISO_HD, antennaEfficiency, currentForPower, radiationResistanceHD, toDb } from "./physics";

const PRESETS = [
  { label: "Frage 69: 10 m bei 300 kHz (s/λ = 0,01)", sl: 10 / (2.99792458e8 / 300e3) },
  { label: "s = λ/10", sl: 0.1 },
  { label: "s = λ/1000", sl: 0.001 },
];

/** Strahlungswiderstand des Hertz’schen Dipols (11.74) und Antenneneffizienz (Folie S. 220). */
export function RadiationResistance() {
  const [sl, setSl] = useState(0.01);
  const [rv, setRv] = useState(1);

  const rs = radiationResistanceHD(sl); // Gl. (11.74)
  const eff = antennaEfficiency(rs, rv); // S. 220
  const I1W = currentForPower(1, sl); // Gl. (11.73) für P_r = 1 W

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-4 sm:grid-cols-2">
        <Plot
          height={260}
          ariaLabel="Strahlungswiderstand des Hertz’schen Dipols über s/λ, doppelt logarithmisch, mit Verlustwiderstand als Linie"
          x={{ domain: [1e-3, 0.1], label: "s / λ", log: true, tickFormat: (v) => fmt(v, 2) }}
          y={{ domain: [1e-4, 100], label: "Widerstand in Ω", log: true, tickFormat: (v) => fmt(v, 2) }}
          legendPosition="top-left"
          series={[
            { fn: (x) => radiationResistanceHD(x), color: "var(--c-1)", label: "R_S = R_A (11.74)" },
            { fn: () => rv, color: "var(--c-2)", dash: "6 4", label: "R_V (Verluste)" },
          ]}
          markers={[{ x: sl, y: rs, color: "var(--c-1)" }]}
          hoverFormatX={(v) => fmt(v, 3)}
          hoverFormatY={(v) => fmtSI(v, "Ω")}
        />
        <Plot
          height={260}
          ariaLabel="Antenneneffizienz R_S/(R_S+R_V) über s/λ"
          x={{ domain: [1e-3, 0.1], label: "s / λ", log: true, tickFormat: (v) => fmt(v, 2) }}
          y={{ domain: [0, 1], label: "η_eff = R_S/(R_S + R_V)" }}
          series={[{ fn: (x) => antennaEfficiency(radiationResistanceHD(x), rv), color: "var(--c-3)", fill: true, label: "η_eff" }]}
          markers={[{ x: sl, y: eff, color: "var(--c-3)" }]}
          hoverFormatX={(v) => fmt(v, 3)}
          hoverFormatY={(v) => `${fmtFixed(100 * v, 1)} %`}
        />
      </div>
      <Controls cols={2}>
        <Slider label="Dipollänge s / λ" value={sl} onChange={setSl} min={1e-3} max={0.1} log format={(v) => fmt(v, 3)} />
        <Slider label={<>Verlustwiderstand <M>{String.raw`R_V`}</M></>} value={rv} onChange={setRv} min={0.01} max={100} log format={(v) => fmtSI(v, "Ω")} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button key={p.label} active={Math.abs(p.sl - sl) < 1e-6} onClick={() => setSl(p.sl)}>
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`R_S = \tfrac{2}{3}\pi\eta\,(s/\lambda)^2`}</M>, value: fmtSI(rs, "Ω") },
          { label: <M>{String.raw`\eta_{eff} = R_S/(R_S+R_V)`}</M>, value: `${fmtFixed(100 * eff, 2)} % ≙ ${fmtFixed(toDb(eff), 1)} dB` },
          { label: <M>{String.raw`G_{ISO} = \eta_{eff}\cdot 3/2`}</M>, value: `${fmt(G_ISO_HD * eff, 3)} ≙ ${fmtFixed(toDb(G_ISO_HD * eff), 1)} dBi` },
          { label: <M>{String.raw`|I|\ \text{für}\ P_r = 1\,\text{W}`}</M>, value: fmtSI(I1W, "A") },
        ]}
      />
    </div>
  );
}
