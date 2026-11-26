"use client";

import { useRef, useState } from "react";
import { useSize } from "@/components/viz/hooks";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { MicrostripSection } from "./MicrostripSection";
import { epsEff, qNomo } from "./physics";

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Linear scale ε_eff = 1 + q(ε_r − 1): the same bar read as q (bottom) and as ε_eff (top). */
function EpsGauge({ width, er, q }: { width: number; er: number; q: number }) {
  const W = Math.max(280, width);
  const x0 = 46;
  const x1 = W - 30;
  const X = (qq: number) => x0 + qq * (x1 - x0);
  const y = 44;
  const e = epsEff(q, er);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <svg width={W} height={108} role="img" aria-label="Skala: effektive Permittivität zwischen 1 und εr, Füllfaktor zwischen 0 und 1" className="block">
      {/* possible range of q: 0,5 … 1 */}
      <rect x={r2(X(0.5))} y={y - 9} width={r2(X(1) - X(0.5))} height={18} rx={3} style={{ fill: "var(--accent-soft)" }} />
      <line x1={x0} x2={x1} y1={y} y2={y} style={{ stroke: "var(--axis)", strokeWidth: 1.5 }} />
      {ticks.map((t) => (
        <g key={t} fontSize={11.5} style={{ fill: "var(--fg-2)" }}>
          <line x1={r2(X(t))} x2={r2(X(t))} y1={y - 5} y2={y + 5} style={{ stroke: "var(--axis)" }} />
          <text x={r2(X(t))} y={y + 20} textAnchor="middle">
            {fmtFixed(t, 2)}
          </text>
          <text x={r2(X(t))} y={y - 14} textAnchor="middle">
            {fmt(epsEff(t, er), 3)}
          </text>
        </g>
      ))}
      <text x={x0 - 20} y={y + 20} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-3)" }}>
        q
      </text>
      <text x={x0 - 16} y={y - 14} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-3)" }}>
        ε<tspan dy={3} fontSize={8}>eff</tspan>
      </text>
      <text x={r2(X(0.5))} y={y + 36} textAnchor="middle" fontSize={11} style={{ fill: "var(--fg-3)" }}>
        w/h → 0: Mittelwert
      </text>
      <text x={r2(X(1))} y={y + 52} textAnchor="end" fontSize={11} style={{ fill: "var(--fg-3)" }}>
        w/h → ∞: Parallelplatten
      </text>
      {/* operating point */}
      <circle cx={r2(X(q))} cy={y} r={7} style={{ fill: "var(--surface)" }} />
      <circle cx={r2(X(q))} cy={y} r={5.5} style={{ fill: "var(--c-2)" }} />
      <text x={r2(X(q))} y={12} textAnchor="middle" fontSize={12} fontWeight={600} style={{ fill: "var(--c-2)" }}>
        ε<tspan dy={3} fontSize={9}>eff</tspan>
        <tspan dy={-3}> = {fmt(e, 3)}</tspan>
      </text>
    </svg>
  );
}

export function FillFactor() {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: 300 });
  const [wh, setWh] = useState(1);
  const [er, setEr] = useState(4.325);
  const q = qNomo(wh);
  const e = epsEff(q, er);

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <MicrostripSection width={width} wh={wh} q={q} erLabel={`εr = ${fmt(er, 3)}`} />
      <EpsGauge width={width} er={er} q={q} />
      <Controls>
        <Slider label="Formfaktor w/h" value={wh} onChange={setWh} min={0.1} max={10} log format={(v) => fmt(v, 2)} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1.5} max={12} step={0.025} format={(v) => fmt(v, 4)} />
      </Controls>
      <Readout
        items={[
          { label: <>Füllfaktor <M>q</M> (Abb. 9.3)</>, value: fmtFixed(q, 3) },
          { label: <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>, value: fmtFixed(e, 3), color: "var(--c-2)" },
          { label: <M>{String.raw`(1+\varepsilon_r)/2`}</M>, value: fmtFixed((1 + er) / 2, 3) },
          { label: <M>{String.raw`\lambda/\lambda_0 = 1/\sqrt{\varepsilon_\mathrm{eff}}`}</M>, value: fmtFixed(1 / Math.sqrt(e), 3) },
        ]}
      />
    </div>
  );
}
