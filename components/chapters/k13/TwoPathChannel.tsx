"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { db20, TAU } from "@/lib/math";
import {
  groupDelay,
  notchDepth,
  notchFrequencies,
  notchSpacing,
  pathDelay,
  pathLength,
  twoPathH,
  twoPathMag,
  twoPathMax,
} from "./physics";
import { r2, Stems } from "./util";

const F_MIN = 90e6;
const F_MAX = 91e6;
const A1 = 1;

const PRESETS = [
  { label: "Folie S. 276: Autoradio", A2: 0.95, tau1: 4e-6, dTau: 2e-6 },
  { label: "Prüfung: Kanalmessung (d₁ = 2,2 km)", A2: 0.9, tau1: pathDelay(2200), dTau: 2e-6 },
  { label: "A₂ > A₁", A2: 1.1, tau1: 4e-6, dTau: 2e-6 },
];

/** Zweiwegekanal: Stoßantwort (13.2), Betrag (13.4) mit Schwundlöchern (13.5), Gruppenlaufzeit (13.7). */
export function TwoPathChannel() {
  const [A2, setA2] = useState(0.95);
  const [tau1, setTau1] = useState(4e-6);
  const [dTau, setDTau] = useState(2e-6);
  const tau2 = tau1 + dTau;
  const H0 = twoPathMax(A1, A2);

  const notches = notchFrequencies(dTau, F_MIN, F_MAX).map((f) => f / 1e6);
  const depthDb = db20(notchDepth(A1, A2));

  // group delay sampled finely (spikes at the notches are only a few kHz wide)
  const gr = useMemo(() => {
    const H = (w: number) => twoPathH(A1, A2, tau1, tau2, w);
    const pts: [number, number][] = [];
    const n = 3000;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < n; i++) {
      const fMHz = 90 + i / (n - 1);
      const v = groupDelay(H, TAU * fMHz * 1e6, TAU * 20) * 1e6;
      pts.push([fMHz, v]);
      if (isFinite(v)) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    return { pts, lo, hi };
  }, [A2, tau1, tau2]);

  const yLo = Math.max(-200, Math.min(-10, Math.floor(gr.lo / 10) * 10));
  const yHi = Math.min(200, Math.max(10, Math.ceil(gr.hi / 10) * 10));
  const fmtF = (x: number) => `${fmtFixed(x, 3)} MHz`;
  const notchLines = notches.map((f) => ({ at: f, color: "var(--fg-3)", dash: "3 4" }));

  return (
    <div className="flex flex-col gap-3">
      <Plot
        height={150}
        ariaLabel="Stoßantwort h(τ) des Zweiwegekanals: zwei Dirac-Impulse bei τ₁ und τ₂ mit den Gewichten A₁ und A₂"
        x={{ domain: [0, 16], label: "τ in µs" }}
        y={{ domain: [0, 1.6], label: "h(τ)", ticks: [0, 0.5, 1, 1.5] }}
        hover={false}
        margin={{ bottom: 40 }}
      >
        {(s) => (
          <Stems
            s={s}
            items={[
              { x: tau1 * 1e6, y: A1, color: "var(--c-1)", label: "A₁ δ(τ−τ₁)", left: true },
              { x: tau2 * 1e6, y: A2, color: "var(--c-2)", label: "A₂ δ(τ−τ₂)" },
            ]}
          />
        )}
      </Plot>

      <Plot
        height={230}
        ariaLabel="Betrag der Übertragungsfunktion |H|/H₀ in dB zwischen 90 und 91 MHz mit periodischen Schwundlöchern"
        x={{ domain: [90, 91], label: "f in MHz", tickFormat: (v) => fmtFixed(v, 1) }}
        y={{ domain: [-45, 3], label: "|H|/H₀ in dB", ticks: [-40, -30, -20, -10, 0] }}
        series={[
          {
            fn: (f) => db20(twoPathMag(A1, A2, dTau, TAU * f * 1e6) / H0),
            color: "var(--c-1)",
            label: "|H(jω)|/H₀",
            samples: 2000,
          },
        ]}
        vlines={notchLines}
        hoverFormatX={fmtF}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dB`}
      >
        {(s) =>
          notches.length >= 2 ? (
            <g>
              <line
                x1={r2(s.sx(notches[0]))}
                x2={r2(s.sx(notches[1]))}
                y1={r2(s.sy(-38))}
                y2={r2(s.sy(-38))}
                style={{ stroke: "var(--fg-2)", strokeWidth: 1.2 }}
              />
              <text
                x={r2((s.sx(notches[0]) + s.sx(notches[1])) / 2)}
                y={r2(s.sy(-38) - 5)}
                textAnchor="middle"
                fontSize={12}
                style={{ fill: "var(--fg)" }}
              >
                Δf_Notch = 1/Δτ
              </text>
            </g>
          ) : null
        }
      </Plot>

      <Plot
        height={200}
        ariaLabel="Gruppenlaufzeit in Mikrosekunden über der Frequenz; an den Schwundlöchern treten scharfe Spitzen auf"
        x={{ domain: [90, 91], label: "f in MHz", tickFormat: (v) => fmtFixed(v, 1) }}
        y={{ domain: [yLo, yHi], label: "Gruppenlaufzeit in µs" }}
        series={[{ points: gr.pts, color: "var(--c-2)", label: "τ_Gr" }]}
        vlines={notchLines}
        hoverFormatX={fmtF}
        hoverFormatY={(v) => `${fmt(v, 3)} µs`}
      />

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            active={Math.abs(p.A2 - A2) < 1e-6 && Math.abs(p.tau1 - tau1) < 1e-9 && Math.abs(p.dTau - dTau) < 1e-9}
            onClick={() => {
              setA2(p.A2);
              setTau1(p.tau1);
              setDTau(p.dTau);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Controls cols={3}>
        <Slider label={<>Amplitude <M>{String.raw`A_2`}</M> (A₁ = 1)</>} value={A2} onChange={setA2} min={0} max={1.5} step={0.01} format={(v) => fmtFixed(v, 2)} />
        <Slider label={<M>{String.raw`\tau_1`}</M>} value={tau1 * 1e6} onChange={(v) => setTau1(v * 1e-6)} min={0} max={9} step={0.01} format={(v) => `${fmtFixed(v, 2)} µs`} />
        <Slider label={<M>{String.raw`\Delta\tau = \tau_2 - \tau_1`}</M>} value={dTau * 1e6} onChange={(v) => setDTau(v * 1e-6)} min={1} max={6} step={0.05} format={(v) => `${fmtFixed(v, 2)} µs`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`d_1 = c\,\tau_1`}</M>, value: fmtSI(pathLength(tau1), "m") },
          { label: <M>{String.raw`d_2 = c\,\tau_2`}</M>, value: fmtSI(pathLength(tau2), "m") },
          { label: <M>{String.raw`\Delta f_\mathrm{Notch} = 1/\Delta\tau`}</M>, value: fmtSI(notchSpacing(dTau), "Hz") },
          { label: <>Lochtiefe <M>{String.raw`\tfrac{|A_1-A_2|}{A_1+A_2}`}</M></>, value: isFinite(depthDb) ? `${fmtFixed(depthDb, 1)} dB` : "−∞ dB" },
          { label: <>Schwundlöcher bei</>, value: notches.length ? notches.slice(0, 3).map((f) => fmtFixed(f, 3)).join(" · ") + " MHz" : "–" },
          { label: <M>{String.raw`\tau_{Gr}`}</M>, value: `${fmt(gr.lo, 3)} … ${fmt(gr.hi, 3)} µs` },
        ]}
      />
    </div>
  );
}
