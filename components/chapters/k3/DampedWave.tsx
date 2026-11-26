"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, PlayButton, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { SIGMA } from "@/lib/constants";
import { fmt, fmtSI } from "@/lib/format";
import { NP_TO_DB, dampedWave, kE, lossFactor, lossyGamma, skinDepthApprox, standingWaveLossy } from "./physics";
import { lengthUnit, niceCeil, r2 } from "./util";

const PRESETS = [
  { id: "ue6", label: "Übung 6: trockener Erdboden", f: 20e6, sigma: 1e-3, er: 15 },
  { id: "cu5", label: "Kupfer, 5 GHz", f: 5e9, sigma: SIGMA.Cu, er: 1 },
  { id: "cu01", label: "Kupfer, 100 MHz", f: 100e6, sigma: SIGMA.Cu, er: 1 },
] as const;

/** Gl. (3.22), (3.33), (3.34), Eindringtiefe S. 38; Übung 6 (stehende Welle im verlustbehafteten Medium). */
export function DampedWave() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState<number>(PRESETS[0].f);
  const [sigma, setSigma] = useState<number>(PRESETS[0].sigma);
  const [er, setEr] = useState<number>(PRESETS[0].er);
  const [wall, setWall] = useState(false);
  const [q, setQ] = useState(5 / 6);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const s = lossFactor(sigma, f, er); // S. 36
  const k = kE(f, er); // S. 37
  const { alpha, beta } = lossyGamma(s, k); // Gl. (3.22)
  const lam = (2 * Math.PI) / beta; // räumliche Periode der Phase −βz (Gl. 3.34)
  const d = 1 / alpha; // S. 38: d = 1/α
  const dApprox = skinDepthApprox(f, sigma); // S. 38: ≈ √(2/(ωµσ)), gilt im Quasileiter
  const Z = niceCeil(Math.min(3 * lam, 5 * d));
  const { f: uf, u } = lengthUnit(Z);
  const z0 = q * Z;
  const wt = Math.PI * t; // one period per 2 s
  const E = 1; // V/m at z = 0

  const zOf = (x: number) => x / uf; // axis value → metres
  const inst = (x: number) => {
    const z = zOf(x);
    if (!wall) return dampedWave(E, alpha, beta, z, wt); // E e^{−αz} cos(ωt − βz)
    if (z > z0) return NaN;
    const { tot } = standingWaveLossy(E, alpha, beta, z, z0);
    return tot.re * Math.cos(wt) - tot.im * Math.sin(wt); // Re{E_ges e^{jωt}}
  };
  const envInc = (x: number) => (wall && zOf(x) > z0 ? NaN : E * Math.exp(-alpha * zOf(x))); // Gl. (3.33)
  const envRef = (x: number) => {
    const z = zOf(x);
    if (z > z0) return NaN;
    const { ref: rr } = standingWaveLossy(E, alpha, beta, z, z0);
    return Math.hypot(rr.re, rr.im);
  };
  const envTot = (x: number) => {
    const z = zOf(x);
    if (z > z0) return NaN;
    const { tot } = standingWaveLossy(E, alpha, beta, z, z0);
    return Math.hypot(tot.re, tot.im);
  };
  const Ei0 = E * Math.exp(-alpha * z0);
  const showD = d < Z && !wall;
  const active = PRESETS.find((p) => p.f === f && p.sigma === sigma && p.er === er)?.id;

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.id}
            active={active === p.id}
            onClick={() => {
              setF(p.f);
              setSigma(p.sigma);
              setEr(p.er);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Plot
        height={300}
        x={{ domain: [0, Z * uf], label: `z in ${u}` }}
        y={{ domain: [wall ? -2.2 : -1.2, wall ? 2.2 : 1.2], label: "eₓ in V/m" }}
        series={[
          { fn: inst, color: "var(--c-e)", width: 2.5, label: wall ? "eₓ,ges(z, t)" : "eₓ(z, t)", samples: 700 },
          { fn: envInc, color: "var(--c-4)", dash: "6 4", width: 1.75, label: wall ? "|E_i(z)|" : "Hüllkurve e^(−αz)", samples: 300 },
          ...(wall
            ? [
                { fn: envRef, color: "var(--c-5)", dash: "6 4", width: 1.75, label: "|E_r(z)|", samples: 300 },
                { fn: envTot, color: "var(--c-7)", width: 1.75, label: "|E_ges(z)|", samples: 500 },
              ]
            : [{ fn: (x: number) => -envInc(x), color: "var(--c-4)", dash: "6 4", width: 1.75, noHover: true, samples: 300 }]),
        ]}
        vlines={[
          ...(showD ? [{ at: d * uf, label: "d = 1/α", color: "var(--fg-2)" }] : []),
          ...(wall ? [{ at: z0 * uf, label: "Metallwand", color: "var(--fg)", dash: "none" }] : []),
        ]}
        markers={showD ? [{ x: d * uf, y: E / Math.E, color: "var(--c-4)", label: "E/e" }] : []}
        hoverFormatX={(x) => `${fmt(x, 3)} ${u}`}
        under={(sc) =>
          wall ? (
            <rect x={r2(sc.sx(z0 * uf))} y={0} width={r2(Math.max(0, sc.w - sc.sx(z0 * uf)))} height={r2(sc.h)} style={{ fill: "var(--conductor)", opacity: 0.6 }} />
          ) : null
        }
        ariaLabel="Momentaufnahme einer gedämpften ebenen Welle mit exponentieller Hüllkurve; optional mit Reflexion an einer metallischen Wand (stehende Welle)."
      />
      <Controls cols={3}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e3} max={1e10} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label="Leitfähigkeit σ" value={sigma} onChange={setSigma} min={1e-5} max={1e8} log format={(v) => fmtSI(v, "S/m")} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={81} step={0.5} />
        <Toggle checked={wall} onChange={setWall} label="metallische Wand bei z₀ (Übung 6)" />
        {wall ? (
          <Slider label={<M>{String.raw`z_0`}</M>} value={q} onChange={setQ} min={0.3} max={1} step={1 / 120} format={(v) => `${fmt(v * Z * uf, 3)} ${u}`} />
        ) : (
          <div />
        )}
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`s = \sigma/(\varepsilon\omega)`}</M>, value: fmt(s, 3) },
            { label: <M>{String.raw`\alpha`}</M>, value: `${fmt(alpha, 3)} Np/m = ${fmt(alpha * NP_TO_DB, 3)} dB/m` },
            { label: <M>{String.raw`\beta`}</M>, value: `${fmt(beta, 4)} rad/m` },
            { label: <M>{String.raw`2\pi/\beta`}</M>, value: fmtSI(lam, "m") },
            { label: <M>{String.raw`d = 1/\alpha`}</M>, value: fmtSI(d, "m") },
            { label: <M>{String.raw`\sqrt{2/(\omega\mu\sigma)}`}</M>, value: s > 1 ? fmtSI(dApprox, "m") : "– (nur Quasileiter)" },
            ...(wall ? [{ label: <M>{String.raw`|E_i(z_0)|`}</M>, value: `${fmt(Ei0, 3)} V/m` }] : []),
          ]}
        />
      </div>
    </div>
  );
}
