"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Readout } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { Circuit, LineCircuitControls, SLIDE_EXAMPLE, UG } from "./LineCircuitControls";
import { arrivalTime, bounceWaves, finalVoltage, reflA, reflG, Wave } from "./physics";

const T_MIN = -2;
const T_MAX = 20; // wie Abb. 7.6

/** U(z,t) über t an einem festen Ort: Summe der dort eingetroffenen Teilwellen (Treppenkurve). */
function timeSeries(waves: Wave[], z: number): [number, number][] {
  const ev = waves
    .map((w) => ({ t: arrivalTime(w, z), a: w.amp }))
    .filter((e) => e.t <= T_MAX)
    .sort((a, b) => a.t - b.t);
  const pts: [number, number][] = [[T_MIN, 0]];
  let u = 0;
  for (let i = 0; i < ev.length; ) {
    const te = ev[i].t;
    let du = 0;
    while (i < ev.length && Math.abs(ev[i].t - te) < 1e-9) {
      du += ev[i].a;
      i++;
    }
    pts.push([te, u]);
    u += du;
    pts.push([te, u]);
  }
  pts.push([T_MAX, u]);
  return pts;
}

/** Fig. 7.4 / Abb. 7.6: Zeitverlauf am Leitungsanfang und -ende, Endwert (7.28). */
export function StepTime() {
  const [circuit, setCircuit] = useState<Circuit>(SLIDE_EXAMPLE);
  const { RG, ZL, RA } = circuit;
  const waves = useMemo(() => bounceWaves(UG, RG, ZL, RA, T_MAX), [RG, ZL, RA]);
  const uEnd = timeSeries(waves, 1);
  const uStart = timeSeries(waves, 0);
  const uInf = finalVoltage(UG, RG, RA); // Gl. (7.28)

  const all = [...uEnd, ...uStart].map((p) => p[1]);
  const lo = Math.min(0, ...all);
  const hi = Math.max(UG, uInf, ...all);
  const pad = 0.1 * (hi - lo);
  const loop = reflA(RA, ZL) * reflG(RG, ZL);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        x={{ domain: [T_MIN, T_MAX], label: "t / τ", ticks: [-2, 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20] }}
        y={{ domain: [lo - (lo < 0 ? pad : 0), hi + pad], label: "U in V" }}
        series={[
          { points: [[T_MIN, 0], [0, 0], [0, UG], [T_MAX, UG]], color: "var(--fg-3)", dash: "5 4", width: 1.5, label: "U_G(t)" },
          { points: uStart, color: "var(--c-4)", width: 2, label: "U(0, t)" },
          { points: uEnd, color: "var(--c-1)", width: 2.5, label: "U(l, t)" },
        ]}
        hlines={[{ at: uInf, label: `U(∞) = ${fmt(uInf, 3)} V (7.28)`, color: "var(--c-1)" }]}
        legendPosition="below"
        hoverFormatX={(t) => `${fmt(t, 3)} τ`}
        hoverFormatY={(v) => `${fmt(v, 3)} V`}
        ariaLabel="Treppenförmiger Zeitverlauf der Spannung am Anfang und am Ende der Leitung nach dem Einschalten, mit dem Endwert nach Gleichung 7.28"
      />
      <Readout
        items={[
          { label: <M>{String.raw`U(l,\tau)`}</M>, value: `${fmt(uEnd[2]?.[1] ?? 0, 3)} V`, color: "var(--c-1)" },
          { label: <>Simulation bei 20τ</>, value: `${fmt(uEnd[uEnd.length - 1][1], 4)} V` },
          { label: <M>{String.raw`\rho_A\,\rho_G`}</M>, value: fmt(loop, 3) },
          { label: <>Endwert (7.28)</>, value: `${fmt(uInf, 4)} V` },
        ]}
      />
      <LineCircuitControls circuit={circuit} onChange={setCircuit} />
    </div>
  );
}
