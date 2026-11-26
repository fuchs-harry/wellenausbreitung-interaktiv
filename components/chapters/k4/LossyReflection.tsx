"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { abs } from "@/lib/complex";
import { fmt, fmtDeg, fmtFixed } from "@/lib/format";
import { brewsterAngle, DEG, deltaRel, gammaTE, gammaTM, nSquared, phase } from "./physics";

/**
 * Bild 4: Nichtideales Dielektrikum (Folie 45). Medium 1 = Luft (δ1 = ε0), Medium 2 mit
 * δ2 = ε2 − jσ2/ω = ε2 (1 − j s2). Komplexes n² = δ2/δ1 in den Fresnelschen Formeln
 * → komplexe Reflexionsfaktoren, Quasi-Brewster-Winkel (Reflexionsminimum).
 */
export function LossyReflection() {
  const [epsR, setEpsR] = useState(4);
  const [sLoss, setSLoss] = useState(0.3);

  const nsq = nSquared(deltaRel(1, 0), deltaRel(epsR, sLoss));
  const nsq0 = nSquared(deltaRel(1, 0), deltaRel(epsR, 0));
  const th = (d: number) => Math.min(d, 89.999) * DEG;

  // Quasi-Brewster-Winkel: numerisch gesuchtes Minimum von |Γ_TM(Θ1)|
  let gMin = Infinity;
  let thQB = 0;
  for (let d = 0; d <= 89.9; d += 0.05) {
    const g = abs(gammaTM(nsq, d * DEG));
    if (g < gMin) {
      gMin = g;
      thQB = d;
    }
  }
  const thB = brewsterAngle(Math.sqrt(epsR)) / DEG;

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={280}
        legend={false}
        ariaLabel="Betrag der Reflexionsfaktoren über dem Einfallswinkel für ein verlustbehaftetes Medium 2"
        x={{ domain: [0, 90], label: "Θ₁ in °", ticks: [0, 15, 30, 45, 60, 75, 90] }}
        y={{ domain: [0, 1], label: "|Γ|" }}
        series={[
          { fn: (d) => abs(gammaTE(nsq, th(d))), color: "var(--c-1)", label: "|Γ_TE|", samples: 541 },
          { fn: (d) => abs(gammaTM(nsq, th(d))), color: "var(--c-2)", label: "|Γ_TM|", dash: "7 4", samples: 541 },
          { fn: (d) => abs(gammaTM(nsq0, th(d))), color: "var(--fg-3)", label: "|Γ_TM| (σ₂ = 0)", width: 1.3, dash: "2 3", samples: 541 },
        ]}
        markers={[{ x: thQB, y: gMin, color: "var(--c-2)", label: "Quasi-Brewster" }]}
        vlines={[{ at: thB, color: "var(--fg-3)", label: "Θ_B (σ₂ = 0)" }]}
        hoverFormatX={(d) => fmtDeg(d, 1)}
        hoverFormatY={(v) => fmtFixed(v, 3)}
      />
      <Plot
        height={210}
        legend={false}
        ariaLabel="Phase der Reflexionsfaktoren über dem Einfallswinkel"
        x={{ domain: [0, 90], label: "Θ₁ in °", ticks: [0, 15, 30, 45, 60, 75, 90] }}
        y={{ domain: [-20, 200], label: "φ in °", ticks: [0, 90, 180] }}
        series={[
          { fn: (d) => phase(gammaTE(nsq, th(d))) / DEG, color: "var(--c-1)", label: "φ_TE", samples: 541 },
          { fn: (d) => phase(gammaTM(nsq, th(d))) / DEG, color: "var(--c-2)", label: "φ_TM", dash: "7 4", samples: 541 },
          { fn: (d) => phase(gammaTM(nsq0, th(d))) / DEG, color: "var(--fg-3)", label: "φ_TM (σ₂ = 0)", width: 1.3, dash: "2 3", samples: 541 },
        ]}
        hoverFormatX={(d) => fmtDeg(d, 1)}
        hoverFormatY={(v) => fmtDeg(v, 1)}
      />
      <Legend
        items={[
          { label: "TE", color: "var(--c-1)" },
          { label: "TM", color: "var(--c-2)", dash: true },
          { label: "TM ohne Verluste (σ₂ = 0)", color: "var(--fg-3)", dash: true },
        ]}
      />
      <Controls cols={2}>
        <Slider label={<M>{String.raw`\varepsilon_{r2} = \varepsilon_2/\varepsilon_0`}</M>} value={epsR} onChange={setEpsR} min={1.5} max={30} step={0.1} format={(v) => fmt(v, 3)} />
        <Slider
          label={<M>{String.raw`s_2 = \sigma_2/(\omega\varepsilon_2)`}</M>}
          value={sLoss}
          onChange={setSLoss}
          min={0.001}
          max={10}
          log
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`n^2 = \delta_2/\delta_1`}</M>, value: `${fmt(nsq.re, 3)} − j·${fmt(-nsq.im, 3)}` },
          { label: <M>{String.raw`\Theta_B\;(\sigma_2 = 0)`}</M>, value: fmtDeg(thB, 1) },
          { label: "Quasi-Brewster-Winkel", value: fmtDeg(thQB, 1), color: "var(--c-2)" },
          { label: <M>{String.raw`|\Gamma_{TM}|_{\min}`}</M>, value: fmtFixed(gMin, 3), color: "var(--c-2)" },
        ]}
      />
    </div>
  );
}
