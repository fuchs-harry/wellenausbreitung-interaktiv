"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { rd } from "./PolarPlot";
import { apertureGain, beamwidthApprox, circleArea, lambdaOf, rayleighDistance, toDb } from "./physics";

const DEG = 180 / Math.PI;

/** BSP 34: Durchmesser des ASTRA-Spiegels aus G = EIRP/P_L, f = 11 GHz, w = 0,8 – Gl. (11.51) nach A aufgelöst */
const astraD = (() => {
  const G = 10 ** ((50 - 10 * Math.log10(47)) / 10);
  const lam = lambdaOf(11e9);
  const A = (G * lam * lam) / (4 * Math.PI * 0.8);
  return Math.sqrt((4 * A) / Math.PI);
})();

const PRESETS = [
  { label: "ASTRA-Spiegel (BSP 34): 11 GHz, w = 0,8", D: astraD, f: 11e9, w: 0.8 },
  { label: "Übung 21: D = 7 m, w = 0,7, 1,5 GHz", D: 7, f: 1.5e9, w: 0.7 },
  { label: "… dieselbe Antenne bei 15 GHz", D: 7, f: 15e9, w: 0.7 },
];

/** Gewinn einer Aperturantenne aus ihrer Fläche: Gl. (11.50), (11.51). */
export function ApertureGain() {
  const [D, setD] = useState(1.2);
  const [f, setF] = useState(11e9);
  const [w, setW] = useState(0.7);

  const lam = lambdaOf(f);
  const A = circleArea(D);
  const G = apertureGain(A, w, lam); // Gl. (11.51)
  const G1 = apertureGain(A, 1, lam); // Gl. (11.50), w = 1
  const gDb = (d: number, ww: number) => toDb(apertureGain(circleArea(d), ww, lam));
  const yLo = Math.floor(gDb(0.1, 0.3) / 10) * 10;
  const yHi = Math.ceil(gDb(20, 1) / 10) * 10;
  const th3 = beamwidthApprox(lam, D, w) * DEG; // Übung 21

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_170px]">
        <Plot
          height={270}
          ariaLabel="Gewinn in dBi über dem Spiegeldurchmesser bei fester Frequenz, für den gewählten Flächenwirkungsgrad und für w = 1"
          x={{ domain: [0.1, 20], label: "Durchmesser D", log: true, tickFormat: (v) => fmtSI(v, "m", 2) }}
          y={{ domain: [yLo, yHi], label: "G_iso in dBi" }}
          legendPosition="top-left"
          series={[
            { fn: (d) => gDb(d, 1), color: "var(--c-2)", dash: "6 4", label: "w = 1 (11.50)" },
            { fn: (d) => gDb(d, w), color: "var(--c-1)", label: `w = ${fmtFixed(w, 2)} (11.51)` },
          ]}
          markers={[{ x: D, y: toDb(G), color: "var(--c-1)" }]}
          hoverFormatX={(v) => fmtSI(v, "m")}
          hoverFormatY={(v) => `${fmtFixed(v, 1)} dBi`}
        />
        <ApertureSketch w={w} dOverLambda={D / lam} />
      </div>
      <Controls cols={3}>
        <Slider label="Durchmesser D" value={D} onChange={setD} min={0.1} max={20} log format={(v) => fmtSI(v, "m")} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={3e8} max={5e10} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label="Flächenwirkungsgrad w" value={w} onChange={setW} min={0.3} max={1} step={0.01} format={(v) => fmtFixed(v, 2)} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            onClick={() => {
              setD(p.D);
              setF(p.f);
              setW(p.w);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`A = D^2\pi/4`}</M>, value: `${fmt(A, 4)} m²` },
          { label: <M>{String.raw`A_e = A\,w`}</M>, value: `${fmt(A * w, 4)} m²` },
          { label: <M>{String.raw`G_{iso} = \frac{4\pi}{\lambda^2} A w`}</M>, value: `${fmt(G, 4)} ≙ ${fmtFixed(toDb(G), 2)} dBi` },
          { label: "Verlust durch w", value: `${fmtFixed(toDb(G) - toDb(G1), 2)} dB` },
          { label: <M>{String.raw`\theta_{3dB} \approx \lambda/(D\sqrt w)`}</M>, value: `${fmtFixed(th3, 2)}°` },
          { label: <M>{String.raw`r_R = 2D^2/\lambda`}</M>, value: fmtSI(rayleighDistance(D, lam), "m") },
          { label: <M>{String.raw`D/\lambda`}</M>, value: fmt(D / lam, 4) },
        ]}
      />
    </div>
  );
}

/** Tatsächliche Fläche A und wirksame Fläche A_e = w A als Kreise (D_eff = D √w, Übung 21) */
function ApertureSketch({ w, dOverLambda }: { w: number; dOverLambda: number }) {
  const R = 70;
  const re = R * Math.sqrt(w);
  const lamPx = Math.max(1, Math.min(2 * R, (2 * R) / dOverLambda));
  return (
    <svg viewBox="0 0 170 200" className="mx-auto h-[200px] w-[170px]" role="img" aria-label="Tatsächliche und wirksame Fläche der Apertur">
      <circle cx={85} cy={85} r={R} style={{ fill: "var(--surface-2)", stroke: "var(--fg-3)", strokeWidth: 1.5 }} />
      <circle cx={85} cy={85} r={rd(re)} style={{ fill: "var(--c-1)", fillOpacity: 0.25, stroke: "var(--c-1)", strokeWidth: 1.5, strokeDasharray: "4 3" }} />
      <text x={85} y={rd(85 - re + 16)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
        Aₑ = w·A
      </text>
      <text x={85} y={22} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
        A
      </text>
      <line x1={15} x2={rd(15 + lamPx)} y1={178} y2={178} style={{ stroke: "var(--fg)", strokeWidth: 2 }} />
      <text x={15} y={195} fontSize={11} style={{ fill: "var(--fg-2)" }}>
        λ (gleicher Maßstab wie D)
      </text>
    </svg>
  );
}
