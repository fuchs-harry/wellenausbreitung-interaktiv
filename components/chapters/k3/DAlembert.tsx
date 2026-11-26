"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { PULSES, PulseKind, dAlembert, phaseVelocity } from "./physics";
import { r2 } from "./util";

const Z0 = 2.2; // start positions ∓Z0 of the two pulses (m)
const ZMAX = 3;
const NS_PER_S = 2; // animation: 2 ns physical time per second

const SHAPES: { value: PulseKind; label: string }[] = [
  { value: "glocke", label: "Glocke" },
  { value: "asym", label: "unsymmetrisch" },
  { value: "zug", label: "Wellenzug" },
];

/** Gl. (3.10), (3.11): two arbitrary pulse shapes travelling in opposite directions, and their sum. */
export function DAlembert() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [s1, setS1] = useState<PulseKind>("asym");
  const [s2, setS2] = useState<PulseKind>("glocke");
  const [c1, setC1] = useState(1);
  const [c2, setC2] = useState(0.7);
  const [er, setEr] = useState(1);
  const { t: ta, reset } = useAnimationTime({ playing, speed: 1, ref });

  const v = phaseVelocity(er); // Gl. (3.11), µr = 1
  const vNs = v * 1e-9; // m/ns
  const tEnd = (ZMAX + 0.9 + Z0) / vNs; // ns until both pulses have left the window
  const t = (ta * NS_PER_S) % tEnd; // ns
  // f1 centred at −Z0, f2 at +Z0 at t = 0 (any shape is allowed, S. 22)
  const f1 = (u: number) => PULSES[s1](u + Z0);
  const f2 = (u: number) => PULSES[s2](u - Z0);
  const at = (z: number) => dAlembert(f1, f2, c1, c2, vNs, z, t);
  const p1 = -Z0 + vNs * t;
  const p2 = Z0 - vNs * t;

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Plot
        height={300}
        x={{ domain: [-ZMAX, ZMAX], label: "z in m" }}
        y={{ domain: [-2.1, 2.1], label: "eₓ in V/m" }}
        series={[
          { fn: (z) => at(z).plus, color: "var(--c-4)", dash: "6 4", label: "c₁f₁(z − vt)", samples: 500 },
          { fn: (z) => at(z).minus, color: "var(--c-7)", dash: "6 4", label: "c₂f₂(z + vt)", samples: 500 },
          { fn: (z) => at(z).sum, color: "var(--c-e)", width: 2.75, label: "eₓ(z, t)", samples: 500 },
        ]}
        hoverFormatX={(z) => `${fmt(z, 3)} m`}
        ariaLabel="Zwei beliebige Pulse laufen mit der Geschwindigkeit v in entgegengesetzte Richtungen; ihre Summe ist die Lösung eₓ(z,t) der Wellengleichung."
      >
        {({ sx, sy }) => (
          <g pointerEvents="none">
            {[
              { p: p1, d: 1, c: "var(--c-4)", lab: "v" },
              { p: p2, d: -1, c: "var(--c-7)", lab: "v" },
            ].map((a, i) =>
              Math.abs(a.p) < ZMAX - 0.2 ? (
                <g key={i}>
                  <line
                    x1={r2(sx(a.p))}
                    x2={r2(sx(a.p + a.d * 0.55))}
                    y1={r2(sy(-1.75))}
                    y2={r2(sy(-1.75))}
                    style={{ stroke: a.c, strokeWidth: 2 }}
                  />
                  <path
                    d={`M${r2(sx(a.p + a.d * 0.55))},${r2(sy(-1.75))} l${-a.d * 7},-4 l0,8 z`}
                    style={{ fill: a.c }}
                  />
                  <text x={r2(sx(a.p + a.d * 0.27))} y={r2(sy(-1.75) - 6)} textAnchor="middle" fontSize={12} style={{ fill: a.c }}>
                    {a.lab}
                  </text>
                </g>
              ) : null,
            )}
          </g>
        )}
      </Plot>
      <Controls>
        <Segmented label={<>Form von <M>{String.raw`f_1`}</M> (vorlaufend)</>} value={s1} onChange={setS1} options={SHAPES} />
        <Segmented label={<>Form von <M>{String.raw`f_2`}</M> (rücklaufend)</>} value={s2} onChange={setS2} options={SHAPES} />
        <Slider label={<M>{String.raw`c_1`}</M>} value={c1} onChange={setC1} min={-1} max={1} step={0.05} unit="V/m" />
        <Slider label={<M>{String.raw`c_2`}</M>} value={c2} onChange={setC2} min={-1} max={1} step={0.05} unit="V/m" />
        <Slider label={<><M>{String.raw`\varepsilon_r`}</M> (mit <M>{String.raw`\mu_r = 1`}</M>)</>} value={er} onChange={setEr} min={1} max={9} step={0.1} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`v = c_0/\sqrt{\varepsilon_r\mu_r}`}</M>, value: fmtSI(v, "m/s") },
            { label: <M>{String.raw`t`}</M>, value: `${fmtFixed(t, 1)} ns` },
          ]}
        />
      </div>
    </div>
  );
}
