"use client";

import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { clamp, deg2rad, TAU } from "@/lib/math";
import { useState } from "react";
import { beatPeriod, dopplerShift, wavelength } from "./physics";
import { r2, Stems } from "./util";

const E1 = 1;
const E2 = 0.8;
const T_WIN = 0.2; // s

const PRESETS = [
  { label: "Übung Bsp. 24: Fahrt quer (67,5° / 112,5°)", f: 900e6, v: 60, g1: 67.5, g2: 112.5 },
  { label: "Welle von hinten und von vorn (0° / 180°)", f: 900e6, v: 60, g1: 0, g2: 180 },
  { label: "fast gleiche Richtung (30° / 40°)", f: 900e6, v: 60, g1: 30, g2: 40 },
];

/** Vector sketch: v to the right, wave i arrives with angle γ_i between k_i and v (Folie S. 279). */
function VectorSketch({ g1, g2 }: { g1: number; g2: number }) {
  const R = { x: 130, y: 88 };
  const L = 78;
  const k = (g: number, sgn: number) => ({ x: Math.cos(g), y: sgn * Math.sin(g) });
  const waves = [
    { g: g1, d: k(g1, 1), color: "var(--c-1)", name: "k₁", gam: "γ₁", sgn: 1 },
    { g: g2, d: k(g2, -1), color: "var(--c-2)", name: "k₂", gam: "γ₂", sgn: -1 },
  ];
  // arc from the direction of v (angle 0) to the continuation of k̂ (SVG coordinates, y down)
  const arc = (g: number, sgn: number, r: number) => {
    const x1 = r2(R.x + r);
    const y1 = R.y;
    const x2 = r2(R.x + r * Math.cos(g));
    const y2 = r2(R.y + sgn * r * Math.sin(g));
    return `M${x1},${y1} A${r},${r} 0 0 ${sgn > 0 ? 1 : 0} ${x2},${y2}`;
  };
  return (
    <svg viewBox="0 0 260 176" className="h-auto w-full max-w-[320px]" role="img" aria-label="Skizze: Geschwindigkeit v des Empfängers und Ausbreitungsrichtungen k₁, k₂ der beiden Wellen mit den Winkeln γ₁, γ₂">
      <defs>
        {["c-1", "c-2", "c-4"].map((c) => (
          <marker key={c} id={`k13dop-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" style={{ fill: `var(--${c})` }} />
          </marker>
        ))}
      </defs>
      {waves.map((w) => {
        // w.d = k̂ in SVG coordinates (y down); the wave arrives at the receiver: arrow from R − L·k̂ to R
        const sx = r2(R.x - L * w.d.x);
        const sy = r2(R.y - L * w.d.y);
        const ex = r2(R.x + 34 * w.d.x);
        const ey = r2(R.y + 34 * w.d.y);
        return (
          <g key={w.name}>
            <line x1={sx} y1={sy} x2={r2(R.x - 6 * w.d.x)} y2={r2(R.y - 6 * w.d.y)} style={{ stroke: w.color, strokeWidth: 2.2 }} markerEnd={`url(#k13dop-${w.color.slice(6, 9)})`} />
            <line x1={R.x} y1={R.y} x2={ex} y2={ey} style={{ stroke: w.color, strokeWidth: 1, strokeDasharray: "3 3" }} />
            <path d={arc(w.g, w.sgn, 24)} style={{ fill: "none", stroke: w.color, strokeWidth: 1.2 }} />
            <text x={r2(sx + (sx < R.x ? -4 : 4))} y={r2(sy + (w.sgn > 0 ? -4 : 14))} textAnchor={sx < R.x ? "end" : "start"} fontSize={13} style={{ fill: w.color }} fontWeight={600}>
              {w.name}
            </text>
            <text x={r2(R.x + 32 * Math.cos(w.g / 2) + 2)} y={r2(R.y + w.sgn * 32 * Math.sin(w.g / 2) + (w.sgn > 0 ? 10 : -2))} fontSize={12} style={{ fill: w.color }}>
              {w.gam}
            </text>
          </g>
        );
      })}
      <line x1={R.x} y1={R.y} x2={R.x + 92} y2={R.y} style={{ stroke: "var(--c-4)", strokeWidth: 2.6 }} markerEnd="url(#k13dop-c-4)" />
      <text x={R.x + 96} y={R.y + 4} fontSize={13} fontWeight={600} style={{ fill: "var(--c-4)" }}>
        v
      </text>
      <circle cx={R.x} cy={R.y} r={5} style={{ fill: "var(--fg)", stroke: "var(--surface)", strokeWidth: 2 }} />
      <text x={R.x - 8} y={R.y + 22} textAnchor="end" fontSize={11} style={{ fill: "var(--fg-2)" }}>
        Empfänger
      </text>
    </svg>
  );
}

/** Doppler (13.11)/(13.12) und Schwebung zweier Wellen (Folie S. 280). */
export function DopplerBeat() {
  const [f, setF] = useState(900e6);
  const [vKmh, setVKmh] = useState(60);
  const [g1Deg, setG1] = useState(67.5);
  const [g2Deg, setG2] = useState(112.5);

  const v = vKmh / 3.6;
  const fD1 = dopplerShift(f, v, deg2rad(g1Deg));
  const fD2 = dopplerShift(f, v, deg2rad(g2Deg));
  const fdMax = v / wavelength(f); // v/λ = |Δf_D| für γ = 0 (13.11)
  const dF = Math.abs(fD2 - fD1);
  const Tb = beatPeriod(fD1, fD2);
  const xr = Math.max(5, 1.3 * fdMax);
  const fVis = clamp(12 * dF, 150, 1500); // symbolic carrier for the drawing only

  const ph = (t: number) => {
    const re = E1 * Math.cos(TAU * fD1 * t) + E2 * Math.cos(TAU * fD2 * t);
    const im = E1 * Math.sin(TAU * fD1 * t) + E2 * Math.sin(TAU * fD2 * t);
    return { re, im };
  };
  const env = (tms: number) => {
    const p = ph(tms / 1000);
    return Math.hypot(p.re, p.im);
  };
  const inst = (tms: number) => {
    const p = ph(tms / 1000);
    const w = TAU * fVis * (tms / 1000);
    return p.re * Math.cos(w) - p.im * Math.sin(w);
  };
  const bracket = isFinite(Tb) && Tb <= T_WIN ? (2 * Tb <= T_WIN ? [Tb, 2 * Tb] : [0, Tb]) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex justify-center">
          <VectorSketch g1={deg2rad(g1Deg)} g2={deg2rad(g2Deg)} />
        </div>
        <Plot
          height={200}
          ariaLabel="Spektrum am Empfänger: zwei um die Dopplerfrequenzen verschobene Spektrallinien"
          x={{ domain: [-xr, xr], label: "f − f₀ in Hz" }}
          y={{ domain: [0, 1.3], label: "P(f)", ticks: [0, 0.5, 1] }}
          hover={false}
          vlines={[
            { at: 0, color: "var(--fg-3)", label: "f₀" },
            { at: -fdMax, color: "var(--fg-3)", dash: "2 4", label: "−v/λ" },
            { at: fdMax, color: "var(--fg-3)", dash: "2 4" },
          ]}
        >
          {(s) => (
            <Stems
              s={s}
              items={[
                { x: fD1, y: E1 * E1, color: "var(--c-1)", label: "Welle 1", left: fD1 < fD2 },
                { x: fD2, y: E2 * E2, color: "var(--c-2)", label: "Welle 2", left: fD2 < fD1 },
              ]}
            />
          )}
        </Plot>
      </div>
      <Plot
        height={220}
        ariaLabel="Empfangssignal im Zeitbereich: Schwebung mit der Periode 1/|f₂ − f₁|"
        x={{ domain: [0, T_WIN * 1000], label: "t in ms" }}
        y={{ domain: [-2.3, 2.6], label: "E(t)", ticks: [-2, -1, 0, 1, 2] }}
        series={[
          { fn: inst, color: "var(--fg-3)", width: 1, samples: 3000, label: "Momentanwert (Träger symbolisch)", noHover: true },
          { fn: env, color: "var(--c-1)", label: "Hüllkurve |E(t)|", samples: 800 },
          { fn: (t) => -env(t), color: "var(--c-1)", samples: 800, noHover: true },
        ]}
        legendPosition="below"
        hoverFormatX={(x) => `${fmt(x, 3)} ms`}
        hoverFormatY={(y) => fmtFixed(y, 2)}
      >
        {(s) =>
          bracket ? (
            <g>
              <line x1={r2(s.sx(bracket[0] * 1000))} x2={r2(s.sx(bracket[1] * 1000))} y1={r2(s.sy(2.15))} y2={r2(s.sy(2.15))} style={{ stroke: "var(--fg)", strokeWidth: 1.2 }} />
              {bracket.map((b, i) => (
                <line key={i} x1={r2(s.sx(b * 1000))} x2={r2(s.sx(b * 1000))} y1={r2(s.sy(2.0))} y2={r2(s.sy(2.3))} style={{ stroke: "var(--fg)", strokeWidth: 1.2 }} />
              ))}
              <text x={r2(s.sx(((bracket[0] + bracket[1]) / 2) * 1000))} y={r2(s.sy(2.3) - 2)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
                1/|f₂ − f₁|
              </text>
            </g>
          ) : null
        }
      </Plot>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            active={p.f === f && p.v === vKmh && p.g1 === g1Deg && p.g2 === g2Deg}
            onClick={() => {
              setF(p.f);
              setVKmh(p.v);
              setG1(p.g1);
              setG2(p.g2);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Controls>
        <Slider label="Frequenz f₀" value={f} onChange={setF} min={1e8} max={6e9} log format={(x) => fmtSI(x, "Hz")} />
        <Slider label="Geschwindigkeit v" value={vKmh} onChange={setVKmh} min={0} max={150} step={1} format={(x) => `${fmtFixed(x, 0)} km/h`} />
        <Slider label={<M>{String.raw`\gamma_1`}</M>} value={g1Deg} onChange={setG1} min={0} max={180} step={0.5} format={(x) => `${fmtFixed(x, 1)}°`} />
        <Slider label={<M>{String.raw`\gamma_2`}</M>} value={g2Deg} onChange={setG2} min={0} max={180} step={0.5} format={(x) => `${fmtFixed(x, 1)}°`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`v/\lambda`}</M>, value: `${fmtFixed(fdMax, 1)} Hz` },
          { label: <M>{String.raw`\Delta f_{D,1}`}</M>, value: `${fmtFixed(fD1, 1)} Hz`, color: "var(--c-1)" },
          { label: <M>{String.raw`\Delta f_{D,2}`}</M>, value: `${fmtFixed(fD2, 1)} Hz`, color: "var(--c-2)" },
          { label: <M>{String.raw`|f_2 - f_1|`}</M>, value: `${fmtFixed(dF, 1)} Hz` },
          { label: <>Schwebungsperiode <M>{String.raw`1/|f_2-f_1|`}</M></>, value: isFinite(Tb) ? `${fmt(Tb * 1000, 3)} ms` : "∞" },
        ]}
      />
    </div>
  );
}
