"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { abs, arg, c, instant } from "@/lib/complex";
import { lineVoltage, reflection, vswr } from "./physics";

const PRESETS = [
  { label: "angepasst (Drehkreuz, 50 Ω)", ra: 50, xa: 0 },
  { label: "Halbwellendipol ≈ 70 Ω", ra: 70, xa: 0 },
  { label: "Wendelantenne ≈ 130 Ω", ra: 130, xa: 0 },
  { label: "Ganzwellendipol ≈ 4 kΩ (Frage 59)", ra: 4000, xa: 0 },
  { label: "Hertz’scher Dipol: 0,08 Ω, X_A ≪ 0", ra: 0.08, xa: -2000 },
];

/** Stehwelle auf der Speiseleitung: ρ nach (7.25), VSWR nach (11.67), U(z) nach (7.3). */
export function Vswr() {
  const ref = useRef<HTMLDivElement>(null);
  const [ra, setRa] = useState(130);
  const [xa, setXa] = useState(0);
  const [zl, setZl] = useState<50 | 75>(50);
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = Math.PI * t; // eine Periode alle 2 s

  const rho = reflection(c(ra, xa), zl); // Gl. (7.25)
  const r = abs(rho);
  const m = vswr(r); // Gl. (11.67)

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Plot
        height={270}
        ariaLabel="Spannung längs der Speiseleitung: Momentanwert und Einhüllende zwischen U_min und U_max, Antenne am rechten Ende"
        x={{ domain: [-1, 0], label: "z / λ  (Antenne bei z = 0)" }}
        y={{ domain: [-2.1, 2.1], label: "U / |U_v|" }}
        legendPosition="bottom-left"
        series={[
          { fn: (z) => abs(lineVoltage(rho, z)), color: "var(--c-1)", width: 2.5, label: "|U(z)| (7.3)" },
          { fn: (z) => -abs(lineVoltage(rho, z)), color: "var(--c-1)", width: 2.5, noHover: true },
          { fn: (z) => instant(lineVoltage(rho, z), wt), color: "var(--c-2)", width: 1.6, label: "Re{U e^{jωt}}" },
        ]}
        hlines={[
          { at: 1 + r, color: "var(--fg-2)", label: "|U_max|" },
          { at: 1 - r, color: "var(--fg-3)", label: "|U_min|" },
        ]}
        hoverFormatX={(v) => fmt(v, 3)}
        hoverFormatY={(v) => fmtFixed(v, 3)}
      />
      <Controls cols={2}>
        <Slider label={<><M>{String.raw`R_A`}</M> (Realteil von <M>{String.raw`Z_A`}</M>)</>} value={ra} onChange={setRa} min={0.05} max={1e4} log format={(v) => fmtSI(v, "Ω")} />
        <Slider label={<><M>{String.raw`X_A`}</M> (Imaginärteil)</>} value={xa} onChange={setXa} min={-2000} max={2000} step={1} format={(v) => `${fmt(v, 4)} Ω`} />
        <Segmented
          label={<>Leitungswellenwiderstand <M>{String.raw`Z_L`}</M></>}
          value={zl}
          onChange={setZl}
          options={[
            { value: 50, label: "50 Ω" },
            { value: 75, label: "75 Ω" },
          ]}
        />
        <div className="flex items-end">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        </div>
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            active={p.ra === ra && p.xa === xa}
            onClick={() => {
              setRa(p.ra);
              setXa(p.xa);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`Z_A = R_A + jX_A`}</M>, value: `${fmt(ra, 4)} ${xa < 0 ? "−" : "+"} j${fmt(Math.abs(xa), 4)} Ω` },
          { label: <M>{String.raw`\rho = \frac{Z_A - Z_L}{Z_A + Z_L}`}</M>, value: `${fmtFixed(r, 3)} ∠ ${fmtFixed((arg(rho) * 180) / Math.PI, 1)}°` },
          { label: <M>{String.raw`|\rho|`}</M>, value: r > 1e-9 ? `${fmtFixed(20 * Math.log10(r), 2)} dB` : "−∞ dB" },
          { label: <M>{String.raw`m = \frac{1+|\rho|}{1-|\rho|}`}</M>, value: isFinite(m) && m < 1e5 ? fmt(m, 4) : "≫ 1000" },
        ]}
      />
    </div>
  );
}
