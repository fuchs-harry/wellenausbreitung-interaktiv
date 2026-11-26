"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { EPS0, MU0 } from "@/lib/constants";
import {
  PULSES,
  energyDensityE,
  energyDensityM,
  hFromE,
  harmonic,
  meanPoynting,
  phaseVelocity,
  poyntingZ,
  waveImpedance,
} from "./physics";
import { niceCeil } from "./util";

type Shape = "sinus" | "puls";
const E0 = 1; // V/m

/** S. 25: w_e(t) = w_m(t) for all t; p_z = e_x h_y; mean value E0²/(2η). Forward wave only. */
export function EnergyPoynting() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [shape, setShape] = useState<Shape>("sinus");
  const [er, setEr] = useState(2);
  const [mur, setMur] = useState(1);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const eps = EPS0 * er;
  const mu = MU0 * mur;
  const eta = waveImpedance(er, mur); // S. 23
  const v = phaseVelocity(er, mur); // Gl. (3.11)

  // e_x along z (z in units of λ for the sine wave, in m for the pulse)
  const wt = Math.PI * t; // sine: one period per 2 s
  const vNs = v * 1e-9;
  const zp = -0.6 + ((vNs * t * 2) % 4.2); // pulse centre, travels 2 ns per s
  const ex = (z: number) =>
    shape === "sinus" ? harmonic(E0, wt, 2 * Math.PI * z) : E0 * PULSES.asym(z - zp); // Gl. (3.13) / (3.10)
  const fields = (z: number) => {
    const e = ex(z);
    const { hx, hy } = hFromE(e, 0, eta, 1); // h_y = e_x/η (S. 23)
    return {
      we: energyDensityE(eps, e) * 1e12, // pJ/m³
      wm: energyDensityM(mu, hx, hy) * 1e12,
      pz: poyntingZ(e, 0, hx, hy) * 1e3, // mW/m²
    };
  };
  const weMax = energyDensityE(eps, E0) * 1e12;
  const pMax = (E0 * E0) / eta * 1e3;
  const pMean = meanPoynting(E0, 0, eta) * 1e3; // S. 25
  const wTop = niceCeil(weMax * 1.15);
  const pTop = niceCeil(pMax * 1.15);
  const xAxis = shape === "sinus" ? { domain: [0, 2] as [number, number], label: "z / λ" } : { domain: [0, 3] as [number, number], label: "z in m" };

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Plot
        height={230}
        x={xAxis}
        y={{ domain: [0, wTop], label: "w in pJ/m³" }}
        series={[
          { fn: (z) => fields(z).we, color: "var(--c-e)", width: 4, label: "wₑ(z, t)" },
          { fn: (z) => fields(z).wm, color: "var(--c-h)", width: 2, dash: "6 4", label: "wₘ(z, t)" },
        ]}
        ariaLabel="Elektrische und magnetische Energiedichte der HEW über z: beide Kurven liegen exakt aufeinander."
      />
      <Plot
        height={220}
        x={xAxis}
        y={{ domain: [0, pTop], label: "p_z in mW/m²" }}
        series={[{ fn: (z) => fields(z).pz, color: "var(--c-s)", width: 2.5, fill: true, label: "p_z(z, t) = eₓ h_y" }]}
        hlines={shape === "sinus" ? [{ at: pMean, color: "var(--fg-2)", label: "zeitl. Mittel E₀²/(2η)" }] : []}
        legend={false}
        ariaLabel="z-Komponente des Poyntingvektors über z; bei der Sinuswelle zusätzlich der zeitliche Mittelwert."
      />
      <Controls>
        <Segmented
          label="Zeitverlauf (S. 25: „wir sind noch bei allgemeinen f₁, f₂“)"
          value={shape}
          onChange={setShape}
          options={[
            { value: "sinus", label: "Sinuswelle (3.13)" },
            { value: "puls", label: "beliebiger Puls (3.10)" },
          ]}
        />
        <div />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={9} step={0.1} />
        <Slider label={<M>{String.raw`\mu_r`}</M>} value={mur} onChange={setMur} min={1} max={4} step={0.1} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`\eta`}</M>, value: fmtSI(eta, "Ω") },
            { label: <M>{String.raw`E_0`}</M>, value: `${fmt(E0)} V/m` },
            { label: <M>{String.raw`\max w_e = \max w_m`}</M>, value: `${fmt(weMax, 3)} pJ/m³` },
            { label: <M>{String.raw`\overline{p_z} = E_0^2/(2\eta)`}</M>, value: shape === "sinus" ? `${fmt(pMean, 3)} mW/m²` : "–" },
          ]}
        />
      </div>
    </div>
  );
}
