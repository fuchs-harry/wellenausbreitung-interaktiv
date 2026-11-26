"use client";

import { useRef, useState } from "react";
import { Plot, PlotScales } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { clamp } from "@/lib/math";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { harmonic, waveNumber, wavelength } from "./physics";
import { FieldStrip } from "./FieldStrip";
import { r2 } from "./util";

const ZMAX = 1.2; // m
const TWIN = 8; // ns, time window of the time-signal plot
const NS_PER_S = 1; // animation: 1 ns physical time per second

/** Bracket "label" between x-values a and b at height yv. */
function Bracket({ s, a, b, yv, label }: { s: PlotScales; a: number; b: number; yv: number; label: string }) {
  const x1 = r2(s.sx(a));
  const x2 = r2(s.sx(b));
  const y = r2(s.sy(yv));
  return (
    <g pointerEvents="none" style={{ stroke: "var(--fg-2)" }}>
      <line x1={x1} x2={x2} y1={y} y2={y} />
      <line x1={x1} x2={x1} y1={y - 5} y2={y + 5} />
      <line x1={x2} x2={x2} y1={y - 5} y2={y + 5} />
      <text x={r2((x1 + x2) / 2)} y={y - 6} textAnchor="middle" fontSize={13} style={{ fill: "var(--fg)", stroke: "none" }}>
        {label}
      </text>
    </g>
  );
}

/** Crest positions x of cos(phase(x)) inside [lo, hi], phase linear: phase = p0 + slope·x */
function crests(p0: number, slope: number, lo: number, hi: number): number[] {
  const out: number[] = [];
  const a = (p0 + slope * lo) / (2 * Math.PI);
  const b = (p0 + slope * hi) / (2 * Math.PI);
  for (let m = Math.ceil(Math.min(a, b)); m <= Math.floor(Math.max(a, b)); m++) out.push((2 * Math.PI * m - p0) / slope);
  return out.sort((x, y) => x - y);
}

/** Gl. (3.13), (3.14): snapshot over z (period λ, kλ = 2π) vs. time signal at fixed z0 (period T, ωT = 2π). */
export function Periodicity() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState(0.5e9);
  const [er, setEr] = useState(1);
  const [z0, setZ0] = useState(0.4);
  const [mode, setMode] = useState<"dichte" | "laenge">("dichte");
  const { t: ta, reset } = useAnimationTime({ playing, speed: 1, ref });

  const k = waveNumber(f, er); // Gl. (3.14) k = ω√(µε)
  const lambda = wavelength(f, er); // Gl. (3.14) λ = 2π/k = v/f
  const omega = 2 * Math.PI * f;
  const T = (2 * Math.PI) / omega; // ωT = 2π (S. 27)
  const t = ta * NS_PER_S * 1e-9; // s
  const wt = omega * t;
  const e = (z: number, tt: number) => harmonic(1, omega * tt, k * z); // Gl. (3.13), E0 = 1 V/m
  const tStart = Math.floor((t * 1e9) / TWIN) * TWIN; // ns

  const zc = crests(wt, -k, 0, ZMAX);
  const tc = crests(-k * z0, omega * 1e-9, tStart, tStart + TWIN);

  return (
    <div ref={ref} className="flex flex-col gap-1">
      <FieldStrip mode={mode} wt={wt} k={k} zMax={ZMAX} />
      <Plot
        height={220}
        x={{ domain: [0, ZMAX], label: "z in m   (Momentaufnahme, t fest)" }}
        y={{ domain: [-1.35, 1.35], label: "eₓ in V/m" }}
        series={[{ fn: (z) => e(z, t), color: "var(--c-e)", width: 2.5, label: "eₓ(z, t)", samples: 600 }]}
        vlines={[{ at: z0, label: "z₀", color: "var(--c-4)" }]}
        markers={[{ x: z0, y: e(z0, t), color: "var(--c-4)" }]}
        onPointerData={(x) => setZ0(clamp(x, 0, ZMAX))}
        hoverFormatX={(z) => `${fmt(z, 3)} m`}
        ariaLabel="Momentaufnahme eₓ(z) zu festem Zeitpunkt; der Abstand zweier Wellenberge ist die Wellenlänge. Klicken oder ziehen setzt den Beobachtungsort z₀."
      >
        {(s) =>
          zc.length >= 2 ? (
            <Bracket s={s} a={zc[0]} b={zc[1]} yv={1.17} label="λ" />
          ) : (
            <Bracket s={s} a={0.02} b={0.02 + lambda} yv={1.17} label="λ" />
          )
        }
      </Plot>
      <Plot
        height={220}
        x={{ domain: [tStart, tStart + TWIN], label: "t in ns   (Zeitverlauf am Ort z₀)" }}
        y={{ domain: [-1.35, 1.35], label: "eₓ in V/m" }}
        series={[{ fn: (tn) => e(z0, tn * 1e-9), color: "var(--c-4)", width: 2.5, label: "eₓ(z₀, t)", samples: 600 }]}
        vlines={[{ at: t * 1e9, color: "var(--fg-3)" }]}
        markers={[{ x: t * 1e9, y: e(z0, t), color: "var(--c-4)" }]}
        hoverFormatX={(tn) => `${fmt(tn, 3)} ns`}
        ariaLabel="Zeitverlauf eₓ(t) am festen Ort z₀; der Abstand zweier Maxima ist die Periodendauer."
      >
        {(s) => (tc.length >= 2 ? <Bracket s={s} a={tc[0]} b={tc[1]} yv={1.17} label="T" /> : null)}
      </Plot>
      <div className="mt-3 flex flex-col gap-3">
        <Controls>
          <Slider label="Frequenz f" value={f} onChange={setF} min={0.3e9} max={1.5e9} log format={(x) => fmtSI(x, "Hz")} />
          <Slider label={<><M>{String.raw`\varepsilon_r`}</M> (mit <M>{String.raw`\mu_r = 1`}</M>)</>} value={er} onChange={setEr} min={1} max={9} step={0.1} />
          <Segmented
            label="Feldstärke symbolisiert durch (S. 26)"
            value={mode}
            onChange={setMode}
            options={[
              { value: "dichte", label: "Dichte der Vektoren" },
              { value: "laenge", label: "Länge der Vektoren" },
            ]}
          />
        </Controls>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
          <Readout
            items={[
              { label: <M>{String.raw`k = \omega\sqrt{\mu\varepsilon}`}</M>, value: `${fmt(k, 3)} rad/m` },
              { label: <M>{String.raw`\lambda = 2\pi/k`}</M>, value: fmtSI(lambda, "m") },
              { label: <M>{String.raw`\omega`}</M>, value: `${fmt(omega, 3)} rad/s` },
              { label: <M>{String.raw`T = 2\pi/\omega`}</M>, value: `${fmtFixed(T * 1e9, 3)} ns` },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
