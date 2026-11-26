"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { clamp } from "@/lib/math";
import { epsEff, qNomo, z0Nomo, zL0Naeherung, zLine } from "./physics";

const WH_TICKS = [0.1, 0.2, 0.5, 1, 2, 5, 10];

/** Analyse (S. 168 + Abb. 9.3): Geometrie w/h, ε_r → Z_L,0, q, ε_eff, Z_L */
export function ImpedanceAnalysis() {
  const [wh, setWh] = useState(1);
  const [er, setEr] = useState(4.325);
  const z0 = z0Nomo(wh);
  const z0n = zL0Naeherung(wh);
  const q = qNomo(wh);
  const e = epsEff(q, er);
  const zl = zLine(z0, e);
  const dev = (z0n - z0) / z0;

  return (
    <div className="flex flex-col gap-3">
      <Plot
        height={330}
        x={{ domain: [0.1, 10], log: true, label: "w/h", ticks: WH_TICKS, tickFormat: (v) => fmt(v, 2) }}
        y={{ domain: [0, 280], label: "Wellenwiderstand in Ω" }}
        series={[
          { fn: z0Nomo, color: "var(--c-1)", label: "ZL,0 aus Abb. 9.3 (Luft)" },
          { fn: zL0Naeherung, color: "var(--c-1)", dash: "6 5", label: "ZL,0 Näherungslösung" },
          { fn: (x) => zLine(z0Nomo(x), epsEff(qNomo(x), er)), color: "var(--c-2)", label: `ZL mit εr = ${fmt(er, 3)}` },
        ]}
        hlines={[{ at: 50, label: "50 Ω" }]}
        vlines={[{ at: wh }]}
        markers={[
          { x: wh, y: z0, color: "var(--c-1)" },
          { x: wh, y: zl, color: "var(--c-2)", label: `${fmt(zl, 3)} Ω` },
        ]}
        hoverFormatX={(v) => `w/h = ${fmt(v, 3)}`}
        hoverFormatY={(v) => `${fmt(v, 3)} Ω`}
        onPointerData={(x) => setWh(clamp(x, 0.1, 10))}
        ariaLabel="Wellenwiderstand der Mikrostreifenleitung über w/h: luftgefüllt nach Abb. 9.3 und nach der Näherungsformel, sowie mit Dielektrikum"
        legendPosition="top-right"
      />
      <Controls>
        <Slider label="Formfaktor w/h (oder im Diagramm ziehen)" value={wh} onChange={setWh} min={0.1} max={10} log format={(v) => fmt(v, 3)} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={12} step={0.025} format={(v) => fmt(v, 4)} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`Z_{L,0}`}</M>, value: `${fmtFixed(z0, 1)} Ω (Abb. 9.3)`, color: "var(--c-1)" },
          { label: "Näherungslösung", value: `${fmtFixed(z0n, 1)} Ω (${dev >= 0 ? "+" : "−"}${fmtFixed(Math.abs(dev) * 100, 0)} %)` },
          { label: <M>q</M>, value: fmtFixed(q, 3) },
          { label: <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>, value: fmtFixed(e, 3) },
          { label: <M>{String.raw`Z_L = Z_{L,0}/\sqrt{\varepsilon_\mathrm{eff}}`}</M>, value: `${fmtFixed(zl, 1)} Ω`, color: "var(--c-2)" },
          { label: <M>{String.raw`\lambda/\lambda_0`}</M>, value: fmtFixed(1 / Math.sqrt(e), 3) },
        ]}
      />
    </div>
  );
}
