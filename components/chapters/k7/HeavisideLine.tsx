"use client";

import { Plot } from "@/components/viz/Plot";
import { Controls, Readout } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { LogSlider } from "./LogSlider";
import { fmt, fmtSI } from "@/lib/format";
import { C } from "@/lib/complex";
import { useState } from "react";
import { gamma, heavisideG, LineParams, npToDb, phaseVelocity, vLossless, zLine } from "./physics";

const L = 250e-9; // L′ = 250 nH/m
const CC = 100e-12; // C′ = 100 pF/m  →  √(L′/C′) = 50 Ω
const V0 = vLossless(L, CC); // Gl. (7.8): 1/√(L′C′)
const F_MIN = 100;
const F_MAX = 1e9;
const FTICKS = [1e2, 1e4, 1e6, 1e8];
const fTick = (f: number) => fmtSI(f, "Hz", 2);
const W = (f: number) => 2 * Math.PI * f;

function fmtZ(z: C) {
  const s = z.im < 0 ? "−" : "+";
  return `${fmt(z.re, 3)} ${s} j${fmt(Math.abs(z.im), 2)} Ω`;
}

/**
 * Fig. 7.2.2: Leitung mit R′, L′, G′, C′. γ = α + jβ aus Gl. (7.6), v = ω/Re(k_z) aus Gl. (7.8),
 * Z_L aus Gl. (7.5); Vergleich G′ = 0 gegen Heaviside-Bedingung (7.7) G′ = R′C′/L′.
 */
export function HeavisideLine() {
  const [R, setR] = useState(1);
  const [f0, setF0] = useState(1e5);

  const p0: LineParams = { R, L, G: 0, C: CC };
  const pH: LineParams = { R, L, G: heavisideG(R, L, CC), C: CC }; // Gl. (7.7)
  const fR = R / (2 * Math.PI * L); // ωL′ = R′ (Grenze der Praxis-Bedingung R′ ≪ ωL′)

  const aMax = Math.max(npToDb(gamma(pH, W(F_MAX)).re), npToDb(gamma(p0, W(F_MAX)).re)) * 1.15;

  const vlines = [
    { at: fR, label: "ωL′ = R′", color: "var(--fg-3)" },
    { at: f0, label: "f", color: "var(--fg-2)", dash: "2 3" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Plot
          height={260}
          x={{ domain: [F_MIN, F_MAX], log: true, label: "f", ticks: FTICKS, tickFormat: fTick }}
          y={{ domain: [0, 1.1], label: "v / v₀" }}
          series={[
            { fn: (f) => phaseVelocity(p0, W(f)) / V0, color: "var(--c-1)", label: "G′ = 0" },
            { fn: (f) => phaseVelocity(pH, W(f)) / V0, color: "var(--c-2)", dash: "6 4", label: "Heaviside (7.7)" },
          ]}
          vlines={vlines}
          legendPosition="bottom-right"
          hoverFormatX={(f) => fmtSI(f, "Hz")}
          hoverFormatY={(v) => fmt(v, 4)}
          ariaLabel="Phasengeschwindigkeit bezogen auf 1/√(L′C′) über der Frequenz: ohne Ableitung sinkt sie bei tiefen Frequenzen, mit Heaviside-Bedingung bleibt sie konstant"
        />
        <Plot
          height={260}
          x={{ domain: [F_MIN, F_MAX], log: true, label: "f", ticks: FTICKS, tickFormat: fTick }}
          y={{ domain: [0, aMax], label: "α in dB/m" }}
          series={[
            { fn: (f) => npToDb(gamma(p0, W(f)).re), color: "var(--c-1)", label: "G′ = 0" },
            { fn: (f) => npToDb(gamma(pH, W(f)).re), color: "var(--c-2)", dash: "6 4", label: "Heaviside (7.7)" },
          ]}
          vlines={vlines}
          legendPosition="bottom-right"
          hoverFormatX={(f) => fmtSI(f, "Hz")}
          hoverFormatY={(a) => `${fmt(a, 3)} dB/m`}
          ariaLabel="Dämpfungskonstante α über der Frequenz für G′ = 0 und für die Heaviside-Bedingung"
        />
      </div>
      <Controls>
        <LogSlider label={<>Widerstandsbelag <M>{String.raw`R'`}</M></>} value={R} onChange={setR} min={0.01} max={10} format={(v) => `${fmt(v, 3)} Ω/m`} />
        <LogSlider label="Frequenz f (Ablesepunkt)" value={f0} onChange={setF0} min={F_MIN} max={F_MAX} format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <>Heaviside: <M>{String.raw`G' = R'C'/L'`}</M></>, value: `${fmt(pH.G * 1e3, 3)} mS/m` },
          { label: <M>{String.raw`\omega L' = R'`}</M>, value: `bei ${fmtSI(fR, "Hz")}` },
          { label: <>v/v₀ bei f, G′ = 0</>, value: fmt(phaseVelocity(p0, W(f0)) / V0, 4), color: "var(--c-1)" },
          { label: <>v/v₀ bei f, Heaviside</>, value: fmt(phaseVelocity(pH, W(f0)) / V0, 4), color: "var(--c-2)" },
          { label: <><M>{String.raw`Z_L`}</M> (7.5), G′ = 0</>, value: fmtZ(zLine(p0, W(f0))), color: "var(--c-1)" },
          { label: <><M>{String.raw`Z_L`}</M> (7.5), Heaviside</>, value: fmtZ(zLine(pH, W(f0))), color: "var(--c-2)" },
        ]}
      />
      <p className="text-xs text-fg-3">
        Beispielleitung: <M>{String.raw`L' = 250\,\mathrm{nH/m}`}</M>, <M>{String.raw`C' = 100\,\mathrm{pF/m}`}</M>,{" "}
        <M>{String.raw`v_0 = 1/\sqrt{L'C'} = 2\cdot 10^8\,\mathrm{m/s}`}</M>; <M>{String.raw`R'`}</M> und <M>{String.raw`G'`}</M> frequenzunabhängig.
      </p>
    </div>
  );
}
