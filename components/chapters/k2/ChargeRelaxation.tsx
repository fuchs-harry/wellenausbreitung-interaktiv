"use client";

import { useRef, useState } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI, superscript } from "@/lib/format";
import { EPS0, METALS, chargeRatio, relaxationTime } from "./physics";

/** Farben der vier Metalle (Reihenfolge wie auf Folie 7) und des frei wählbaren Mediums. */
const METAL_COLORS = ["var(--c-1)", "var(--c-2)", "var(--c-3)", "var(--c-4)"];
const OWN_COLOR = "var(--c-7)";
const INV_E = Math.exp(-1);

const decadeLabel = (v: number) => `10${superscript(Math.round(Math.log10(v)))}`;

/**
 * Abklingen freier Ladungen  ρ(t)/ρ0 = e^{−t/τ_D},  τ_D = ε/σ  (Folie 6, aus Gl. 2.6 und 2.16).
 * Metalle mit ε = ε0 wie in der Folien-Notiz "Kupfer: τ_D ≈ 10⁻¹⁹ s".
 */
export function ChargeRelaxation() {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: 300 });
  const [view, setView] = useState<"all" | "zoom">("all");
  const [sigma, setSigma] = useState(1e-3);
  const [er, setEr] = useState(4);
  const [f, setF] = useState(1e9);

  const eps = er * EPS0;
  const tauOwn = relaxationTime(eps, sigma);
  const tauCu = relaxationTime(EPS0, METALS[1].sigma);
  const period = 1 / f;

  const metalSeries = (unit: number): Series[] =>
    METALS.map((m, i) => ({
      fn: (t: number) => chargeRatio(t * unit, m.sigma, EPS0),
      color: METAL_COLORS[i],
      label: `${m.key} (σ = ${fmt(m.sigma / 1e6, 3)} MS/m)`,
      samples: 900,
    }));

  const ownLabel = "eigenes Medium";

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: "all", label: "Überblick (24 Dekaden)" },
          { value: "zoom", label: "Zoom auf die Metalle" },
        ]}
      />
      {view === "all" ? (
        <Plot
          height={300}
          ariaLabel="Abklingen der Raumladung rho/rho0 über der Zeit (logarithmisch) für Silber, Kupfer, Gold, Aluminium und ein frei wählbares Medium"
          x={{
            domain: [1e-21, 1e3],
            log: true,
            label: "t in s",
            ticks: (width < 560 ? [-21, -15, -9, -3, 3] : [-21, -18, -15, -12, -9, -6, -3, 0, 3]).map((e) => 10 ** e),
            tickFormat: decadeLabel,
          }}
          y={{ domain: [0, 1.05], label: "ρ(t) / ρ₀" }}
          series={[
            ...metalSeries(1),
            { fn: (t) => chargeRatio(t, sigma, eps), color: OWN_COLOR, label: ownLabel, width: 2.5, samples: 900 },
          ]}
          hlines={[{ at: INV_E, label: "1/e" }]}
          vlines={period >= 1e-21 && period <= 1e3 ? [{ at: period, label: "1/f", color: "var(--fg-2)" }] : []}
          markers={tauOwn >= 1e-21 && tauOwn <= 1e3 ? [{ x: tauOwn, y: INV_E, color: OWN_COLOR }] : []}
          hoverFormatX={(t) => fmtSI(t, "s")}
          hoverFormatY={(v) => fmt(v, 3)}
        />
      ) : (
        <Plot
          height={300}
          ariaLabel="Zoom: Abklingen der Raumladung in Silber, Kupfer, Gold und Aluminium auf einer linearen Zeitachse bis 10 hoch minus 18 Sekunden"
          x={{ domain: [0, 10], label: "t in 10⁻¹⁹ s" }}
          y={{ domain: [0, 1.05], label: "ρ(t) / ρ₀" }}
          series={metalSeries(1e-19)}
          hlines={[{ at: INV_E, label: "1/e" }]}
          markers={METALS.map((m, i) => ({
            x: relaxationTime(EPS0, m.sigma) / 1e-19,
            y: INV_E,
            color: METAL_COLORS[i],
            r: 4,
          }))}
          hoverFormatX={(t) => `${fmt(t, 3)}·10⁻¹⁹ s`}
          hoverFormatY={(v) => fmt(v, 3)}
        />
      )}

      <Controls cols={3}>
        <Slider
          label={<span>Leitfähigkeit <M>{String.raw`\sigma`}</M> (eigenes Medium)</span>}
          value={sigma}
          onChange={setSigma}
          min={1e-12}
          max={1e8}
          log
          format={(v) => `${fmt(v, 2)} S/m`}
        />
        <Slider
          label={<M>{String.raw`\varepsilon_r`}</M>}
          value={er}
          onChange={setEr}
          min={1}
          max={80}
          step={0.5}
          format={(v) => fmt(v, 3)}
        />
        <Slider
          label="Signalfrequenz f (Linie 1/f)"
          value={f}
          onChange={setF}
          min={1}
          max={1e15}
          log
          format={(v) => fmtSI(v, "Hz")}
        />
      </Controls>

      <Readout
        items={[
          ...METALS.map((m, i) => ({
            label: <M>{String.raw`\tau_D(\text{${m.key}})`}</M>,
            value: fmtSI(relaxationTime(EPS0, m.sigma), "s"),
            color: METAL_COLORS[i],
          })),
          { label: <span><M>{String.raw`\tau_D`}</M> (eigenes Medium)</span>, value: fmtSI(tauOwn, "s"), color: OWN_COLOR },
          { label: <span>1/f</span>, value: fmtSI(period, "s") },
          { label: <span><M>{String.raw`(1/f)/\tau_D`}</M> (Cu)</span>, value: fmt(period / tauCu, 3) },
          { label: <span><M>{String.raw`(1/f)/\tau_D`}</M> (eigen)</span>, value: fmt(period / tauOwn, 3) },
        ]}
      />
    </div>
  );
}
