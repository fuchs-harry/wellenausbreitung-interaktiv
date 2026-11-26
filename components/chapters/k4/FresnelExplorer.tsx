"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtDeg, fmtFixed } from "@/lib/format";
import { abs2, c } from "@/lib/complex";
import { brewsterAngle, criticalAngle, DEG, gammaTE, gammaTM, phase, relIndex } from "./physics";

type View = "abs2" | "real" | "phase";

/**
 * Bild 2: Fresnelsche Formeln (Folie 42/43) über Θ1 – wahlweise |Γ|² (wie Folie 44),
 * Γ selbst (reell, Folie 45 "Γ ∈ ℝ") oder Phase φ = arg Γ (Folie 45).
 */
export function FresnelExplorer() {
  const [n1, setN1] = useState(1);
  const [n2, setN2] = useState(1.5);
  const [view, setView] = useState<View>("abs2");

  const n = relIndex(n1, n2);
  const nsq = c(n * n);
  const thB = brewsterAngle(n) / DEG;
  const th1T = criticalAngle(n) / DEG;
  const hasT = !Number.isNaN(th1T);

  const GTE = (deg: number) => gammaTE(nsq, Math.min(deg, 89.999) * DEG);
  const GTM = (deg: number) => gammaTM(nsq, Math.min(deg, 89.999) * DEG);
  const realOnly = (G: { re: number; im: number }) => (Math.abs(G.im) < 1e-9 ? G.re : NaN);

  const fns =
    view === "abs2"
      ? [(d: number) => abs2(GTE(d)), (d: number) => abs2(GTM(d))]
      : view === "real"
        ? [(d: number) => realOnly(GTE(d)), (d: number) => realOnly(GTM(d))]
        : [(d: number) => phase(GTE(d)) / DEG, (d: number) => phase(GTM(d)) / DEG];
  const labels =
    view === "abs2" ? ["|Γ_TE|²", "|Γ_TM|²"] : view === "real" ? ["Γ_TE", "Γ_TM"] : ["φ_TE", "φ_TM"];
  const y =
    view === "abs2"
      ? { domain: [0, 1] as [number, number], label: "|Γ|²" }
      : view === "real"
        ? { domain: [-1, 1] as [number, number], label: "Γ" }
        : { domain: [-10, 190] as [number, number], label: "φ in °", ticks: [0, 45, 90, 135, 180] };

  const preset = (a: number, b: number) => {
    setN1(a);
    setN2(b);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "abs2", label: "|Γ|²" },
            { value: "real", label: "Γ (reell)" },
            { value: "phase", label: "Phase φ" },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => preset(1, 1.5)} active={n1 === 1 && n2 === 1.5}>
            Luft → Glas
          </Button>
          <Button onClick={() => preset(1.5, 1)} active={n1 === 1.5 && n2 === 1}>
            Glas → Luft
          </Button>
        </div>
      </div>
      <Plot
        height={320}
        legend={false}
        ariaLabel="Reflexionsfaktoren Gamma TE und Gamma TM über dem Einfallswinkel Theta 1"
        x={{ domain: [0, 90], label: "Θ₁ in °", ticks: [0, 15, 30, 45, 60, 75, 90] }}
        y={y}
        series={[
          { fn: fns[0], color: "var(--c-1)", label: labels[0], samples: 721 },
          { fn: fns[1], color: "var(--c-2)", label: labels[1], dash: "7 4", samples: 721 },
        ]}
        vlines={[
          { at: thB, label: "Θ_B", color: "var(--c-2)" },
          ...(hasT ? [{ at: th1T, label: "Θ₁T", color: "var(--fg-2)" }] : []),
        ]}
        hlines={view === "real" ? [{ at: 0, color: "var(--axis)", dash: "none" }] : []}
        hoverFormatX={(d) => fmtDeg(d, 1)}
        hoverFormatY={(v) => fmtFixed(v, view === "phase" ? 1 : 3)}
        under={({ sx, sy, h }) =>
          hasT ? (
            <g>
              <rect x={sx(th1T)} y={0} width={sx(90) - sx(th1T)} height={h} style={{ fill: "var(--fg-3)", fillOpacity: 0.1 }} />
              <text x={(sx(th1T) + sx(90)) / 2} y={view === "abs2" ? sy(0.5) : view === "real" ? sy(-0.5) : sy(30)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
                {view === "real" ? "Γ komplex, |Γ| = 1" : "Totalreflexion"}
              </text>
            </g>
          ) : null
        }
      />
      <Legend
        items={[
          { label: `${labels[0]} (TE)`, color: "var(--c-1)" },
          { label: `${labels[1]} (TM)`, color: "var(--c-2)", dash: true },
          { label: "Θ_B (nur TM)", color: "var(--c-2)", dash: true },
          ...(hasT ? [{ label: "Θ₁T, grau: Totalreflexion", color: "var(--fg-2)", dash: true }] : []),
        ]}
      />
      <Controls cols={2}>
        <Slider label={<M>{String.raw`n_1`}</M>} value={n1} onChange={setN1} min={1} max={3} step={0.01} format={(v) => fmt(v, 3)} />
        <Slider label={<M>{String.raw`n_2`}</M>} value={n2} onChange={setN2} min={1} max={3} step={0.01} format={(v) => fmt(v, 3)} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`n = n_2/n_1`}</M>, value: fmtFixed(n, 3) },
          { label: <M>{String.raw`\Gamma_{TE} = -\Gamma_{TM}\;(\Theta_1 = 0)`}</M>, value: fmtFixed(gammaTE(nsq, 0).re, 3) },
          { label: <M>{String.raw`\Theta_B = \arctan n`}</M>, value: fmtDeg(thB, 1), color: "var(--c-2)" },
          { label: <M>{String.raw`\Theta_{1T} = \arcsin n`}</M>, value: hasT ? fmtDeg(th1T, 1) : "– (n ≥ 1)" },
        ]}
      />
    </div>
  );
}
