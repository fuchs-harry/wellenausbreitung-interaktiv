"use client";

import { useMemo, useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { c, abs } from "@/lib/complex";
import { fmt, fmtFixed } from "@/lib/format";
import { TAU, rad2deg } from "@/lib/math";
import {
  EPS0,
  MU0,
  Medium,
  complexPermittivity,
  expMinusJkz,
  hyFromEx,
  instantaneous,
  lossTangent,
  periodAverage,
  slabBalance,
  waveNumber,
} from "./physics";

/** Rundung auf 6 Nachkommastellen: identische SSR- und Client-Koordinaten (Hydration). */
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const F = 1e9; // 1 GHz
const ER = 4;
const Z1 = 0.05; // linke Begrenzung des Volumens in m
const E0 = c(1); // 1 V/m
const NT = 121; // Zeitpunkte über eine Periode

const DEC = "var(--fg)";
const FLUX = "var(--c-s)";
const DISS = "var(--c-4)";

/** Pfeil in SVG (Pixelkoordinaten). */
function SvgArrow({ x1, y, x2, color }: { x1: number; y: number; x2: number; color: string }) {
  const dir = Math.sign(x2 - x1);
  if (Math.abs(x2 - x1) < 2) return null;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2 - dir * 6} y2={y} style={{ stroke: color, strokeWidth: 2.5 }} />
      <polygon points={`${x2},${y} ${x2 - dir * 9},${y - 5} ${x2 - dir * 9},${y + 5}`} style={{ fill: color }} />
    </g>
  );
}

/**
 * Satz von Poynting (2.27) für ein Volumen z1 ≤ z ≤ z2 (1 m² Querschnitt) im Feld
 * E = e_x E0 e^{−jkz}, k = ω√(μδ) (Gl. 2.35, 2.38), H aus Gl. (2.43).
 */
export function PoyntingBalance() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [sigma, setSigma] = useState(0.05);
  const [dcm, setDcm] = useState(4);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const omega = TAU * F;
  const m: Medium = { eps: ER * EPS0, mu: MU0, sigma, omega };
  const z2 = Z1 + dcm / 100;
  const k = waveNumber(omega, MU0, complexPermittivity(m.eps, sigma, omega));
  const H0 = hyFromEx(E0, k, omega, MU0);
  const wt = TAU * 0.35 * t;
  const phaseDeg = ((rad2deg(wt) % 360) + 360) % 360;

  // Zeitverläufe der drei Terme über eine Periode (in mW/m²)
  const curves = useMemo(() => {
    const med: Medium = { eps: ER * EPS0, mu: MU0, sigma, omega: TAU * F };
    const zb = Z1 + dcm / 100;
    const dec: [number, number][] = [];
    const flux: [number, number][] = [];
    const diss: [number, number][] = [];
    const sum: [number, number][] = [];
    for (let i = 0; i < NT; i++) {
      const ph = (TAU * i) / (NT - 1);
      const b = slabBalance(med, E0, Z1, zb, ph);
      const deg = (360 * i) / (NT - 1);
      dec.push([deg, b.decrease * 1e3]);
      flux.push([deg, b.flux * 1e3]);
      diss.push([deg, b.dissipation * 1e3]);
      sum.push([deg, (b.flux + b.dissipation) * 1e3]);
    }
    const avg = (key: "decrease" | "flux" | "dissipation") =>
      periodAverage((ph) => slabBalance(med, E0, Z1, zb, ph)[key], 90) * 1e3;
    let ymax = 0;
    for (const arr of [dec, flux, diss]) for (const [, v] of arr) ymax = Math.max(ymax, Math.abs(v));
    return { dec, flux, diss, sum, ymax, avgDec: avg("decrease"), avgFlux: avg("flux"), avgDiss: avg("dissipation") };
  }, [sigma, dcm]);

  const now = slabBalance(m, E0, Z1, z2, wt);

  // Momentanwerte entlang z (normiert auf die Amplituden bei z = 0)
  const eAt = (z: number) => instantaneous(expMinusJkz(k, z), wt); // E0 = 1
  const hAt = (z: number) => instantaneous(hyFromEx(expMinusJkz(k, z), k, omega, MU0), wt) / abs(H0);
  const pAt = (z: number) => eAt(z) * hAt(z); // P_z / (E0·|H_y(0)|)

  const ylim = r6(Math.max(0.2, curves.ymax * 1.15));

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Plot
        height={230}
        ariaLabel="Momentanwerte von E_x und H_y entlang z mit dem betrachteten Volumen und den Leistungsflüssen an seinen Grenzflächen"
        x={{ domain: [0, 30], label: "z in cm" }}
        y={{ domain: [-1.5, 1.5], label: "normiert" }}
        series={[
          { fn: (zc) => eAt(zc / 100), color: "var(--c-e)", label: "Eₓ(z,t) / E₀" },
          { fn: (zc) => hAt(zc / 100), color: "var(--c-h)", label: "H_y(z,t) / |H_y(0)|", dash: "6 4" },
        ]}
        hoverFormatX={(zc) => `${fmt(zc, 3)} cm`}
        under={({ sx, sy }) => (
          <rect x={sx(Z1 * 100)} y={sy(1.5)} width={sx(z2 * 100) - sx(Z1 * 100)} height={sy(-1.5) - sy(1.5)} style={{ fill: "var(--c-s)", fillOpacity: 0.1 }} />
        )}
      >
        {({ sx, sy }) => {
          const y = sy(1.28);
          const L = 5; // cm Pfeillänge bei P_z = E0·|H_y(0)|
          const p1 = pAt(Z1);
          const p2 = pAt(z2);
          return (
            <g pointerEvents="none">
              <SvgArrow x1={sx(Z1 * 100)} y={y} x2={sx(Z1 * 100 + L * p1)} color={FLUX} />
              <SvgArrow x1={sx(z2 * 100)} y={y} x2={sx(z2 * 100 + L * p2)} color={FLUX} />
              <text x={sx((Z1 + z2) * 50)} y={sy(-1.3)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
                Volumen V
              </text>
            </g>
          );
        }}
      </Plot>

      <Plot
        height={250}
        ariaLabel="Zeitverlauf der drei Terme der Energiebilanz über eine Periode: Abnahme der Energie, Fluss durch die Hüllfläche, Dissipation"
        x={{ domain: [0, 360], label: "ωt in °", ticks: [0, 90, 180, 270, 360] }}
        y={{ domain: [-ylim, ylim], label: "mW/m² (E₀ = 1 V/m)" }}
        series={[
          { points: curves.dec, color: DEC, label: "Abnahme −∂W/∂t", width: 3 },
          { points: curves.flux, color: FLUX, label: "Abstrahlung ∮P·dF" },
          { points: curves.diss, color: DISS, label: "Dissipation ∫pᵥ dV" },
          { points: curves.sum, color: "var(--c-5)", label: "Summe Abstr. + Diss.", dash: "3 4", width: 2 },
        ]}
        vlines={[{ at: phaseDeg, color: "var(--fg-2)", dash: "2 3" }]}
        markers={[
          { x: phaseDeg, y: r6(now.decrease * 1e3), color: DEC, r: 4 },
          { x: phaseDeg, y: r6(now.flux * 1e3), color: FLUX, r: 4 },
          { x: phaseDeg, y: r6(now.dissipation * 1e3), color: DISS, r: 4 },
        ]}
        hoverFormatX={(v) => `${fmt(v, 3)}°`}
        hoverFormatY={(v) => `${fmt(v, 3)} mW/m²`}
      />

      <Controls>
        <Slider
          label={<span>Leitfähigkeit <M>{String.raw`\sigma`}</M> (f = 1 GHz, εᵣ = 4)</span>}
          value={sigma}
          onChange={setSigma}
          min={0}
          max={0.5}
          step={0.005}
          format={(v) => `${fmtFixed(v, 3)} S/m`}
        />
        <Slider label="Dicke des Volumens z₂ − z₁" value={dcm} onChange={setDcm} min={0.5} max={20} step={0.5} format={(v) => `${fmt(v, 3)} cm`} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`\tan\theta`}</M>, value: fmt(lossTangent(m.eps, sigma, omega), 3) },
            { label: <M>{String.raw`k = \beta - \j\alpha`}</M>, value: `${fmt(k.re, 3)} − j${fmt(-k.im, 3)} 1/m` },
            { label: <span>Zeitmittel Abnahme</span>, value: `${fmt(Math.abs(curves.avgDec) < 1e-9 ? 0 : curves.avgDec, 3)} mW/m²`, color: DEC },
            { label: <span>Zeitmittel Abstrahlung</span>, value: `${fmt(curves.avgFlux, 3)} mW/m²`, color: FLUX },
            { label: <span>Zeitmittel Dissipation</span>, value: `${fmt(curves.avgDiss, 3)} mW/m²`, color: DISS },
            { label: <span>Bilanz jetzt</span>, value: `${fmt(now.decrease * 1e3, 3)} = ${fmt(now.flux * 1e3, 3)} + ${fmt(now.dissipation * 1e3, 3)}` },
          ]}
        />
      </div>
    </div>
  );
}
