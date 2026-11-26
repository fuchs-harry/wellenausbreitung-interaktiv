"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { clamp } from "@/lib/math";
import { fcQTEM, fcTEM, hMax, lambda0 } from "./physics";

const H_DOM: [number, number] = [0.05, 30]; // mm
const F_DOM: [number, number] = [0.5, 1000]; // GHz
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Obere Grenzfrequenzen Gl. (9.1) und S. 176 über der Substratdicke h (w/h fest) */
export function CutoffViz() {
  const [er, setEr] = useState(4.325);
  const [wh, setWh] = useState(2);
  const [h, setH] = useState(1.6); // mm
  const [f, setF] = useState(1.68); // GHz

  const fTEM = (hmm: number) => fcTEM(hmm * 1e-3, er) / 1e9;
  const fQ = (hmm: number) => fcQTEM(wh * hmm * 1e-3, hmm * 1e-3, er) / 1e9;
  const fLim = (hmm: number) => Math.min(fTEM(hmm), fQ(hmm));
  const hm = hMax(lambda0(f * 1e9), er) * 1e3; // mm
  const ok = f < fLim(h);

  return (
    <div className="flex flex-col gap-3">
      <Plot
        height={340}
        x={{ domain: H_DOM, log: true, label: "Substratdicke h in mm", ticks: [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20], tickFormat: (v) => fmt(v, 2) }}
        y={{ domain: F_DOM, log: true, label: "f in GHz", ticks: [1, 10, 100, 1000], tickFormat: (v) => fmt(v, 4) }}
        series={[
          { fn: fTEM, color: "var(--c-1)", label: "fc,TEM (Oberflächenwelle)" },
          { fn: fQ, color: "var(--c-2)", label: `fc,QTEM (w/h = ${fmt(wh, 2)})`, dash: "7 4" },
        ]}
        under={({ sx, sy, h: ph }) => {
          const n = 80;
          let d = "";
          for (let i = 0; i <= n; i++) {
            const x = H_DOM[0] * (H_DOM[1] / H_DOM[0]) ** (i / n);
            d += `${i ? "L" : "M"}${r2(sx(x))},${r2(Math.max(0, Math.min(ph, sy(fLim(x)))))}`;
          }
          d += `L${r2(sx(H_DOM[1]))},0L${r2(sx(H_DOM[0]))},0Z`;
          return (
            <g>
              <path d={d} style={{ fill: "var(--c-8)", fillOpacity: 0.1, stroke: "none" }} />
              <text x={r2(sx(5))} y={r2(sy(300))} textAnchor="middle" fontSize={12} style={{ fill: "var(--c-8)" }}>
                nicht verwenden
              </text>
            </g>
          );
        }}
        hlines={[{ at: f, color: "var(--fg-3)" }]}
        vlines={[{ at: hm, label: "hmax", color: "var(--c-1)" }]}
        markers={[{ x: h, y: f, color: ok ? "var(--c-3)" : "var(--c-8)", label: `${fmt(h, 2)} mm / ${fmt(f, 3)} GHz` }]}
        hoverFormatX={(v) => `h = ${fmt(v, 3)} mm`}
        hoverFormatY={(v) => `${fmt(v, 3)} GHz`}
        onPointerData={(x, y) => {
          setH(clamp(x, H_DOM[0], H_DOM[1]));
          setF(clamp(y, 0.5, 300));
        }}
        legendPosition="bottom-left"
        ariaLabel="Obere Grenzfrequenzen der Mikrostreifenleitung über der Substratdicke, mit Betriebspunkt"
      />
      <Controls>
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1.5} max={12} step={0.025} format={(v) => fmt(v, 4)} />
        <Slider label="Formfaktor w/h" value={wh} onChange={setWh} min={0.1} max={10} log format={(v) => fmt(v, 2)} />
        <Slider label="Substratdicke h (oder Punkt ziehen)" value={h} onChange={setH} min={H_DOM[0]} max={H_DOM[1]} log format={(v) => `${fmt(v, 3)} mm`} />
        <Slider label="Betriebsfrequenz f" value={f} onChange={setF} min={0.5} max={300} log format={(v) => fmtSI(v * 1e9, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`f_{c,\mathrm{TEM}}`}</M>, value: fmtSI(fTEM(h) * 1e9, "Hz"), color: "var(--c-1)" },
          { label: <M>{String.raw`f_{c,\mathrm{QTEM}}`}</M>, value: fmtSI(fQ(h) * 1e9, "Hz"), color: "var(--c-2)" },
          { label: <M>{String.raw`h_\mathrm{max}(f)`}</M>, value: fmtSI(hm * 1e-3, "m") },
          { label: "Betriebspunkt", value: ok ? "unterhalb beider Grenzen" : "zu hoch – nicht verwenden", color: ok ? "var(--c-3)" : "var(--c-8)" },
        ]}
      />
    </div>
  );
}
