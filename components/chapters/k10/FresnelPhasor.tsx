"use client";

import { useId, useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime, useSize } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { abs } from "@/lib/complex";
import { fmtFixed } from "@/lib/format";
import { fresnelCS, knifeEdgeE } from "./physics";
import { r2 } from "./util";

const VMAX = 5;
/* Ortskurve von E/E0 nach Gl. (10.2) für v = −8 … 8 (einmal berechnet). */
const LOCUS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 1600; i++) {
    const e = knifeEdgeE(-8 + i * 0.01);
    pts.push([e.re, e.im]);
  }
  return pts;
})();

const RE: [number, number] = [-0.3, 1.3];
const IM: [number, number] = [-0.42, 0.42];

function ComplexPlane({ v }: { v: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: 280 });
  const id = useId().replace(/:/g, "");
  const pad = 14;
  const s = Math.min((width - 2 * pad) / (RE[1] - RE[0]), 300 / (IM[1] - IM[0]));
  const H = Math.round((IM[1] - IM[0]) * s + 2 * pad);
  const x0 = (width - (RE[1] - RE[0]) * s) / 2;
  const X = (re: number) => r2(x0 + (re - RE[0]) * s);
  const Y = (im: number) => r2(pad + (IM[1] - im) * s);
  const E = knifeEdgeE(v);
  const path = LOCUS.map(([a, b], i) => `${i ? "L" : "M"}${X(a)},${Y(b)}`).join("");
  const arc: string[] = [];
  for (let a = -0.45; a <= 0.45001; a += 0.01) arc.push(`${arc.length ? "L" : "M"}${X(Math.cos(a))},${Y(Math.sin(a))}`);
  const head = (cid: string, color: string) => (
    <marker id={cid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" style={{ fill: color }} />
    </marker>
  );
  const fs = width < 420 ? 11 : 12;
  return (
    <div ref={ref} className="w-full" style={{ height: H }}>
      <svg width={width} height={H} role="img" aria-label="Komplexe Ebene: Ortskurve von E/E0 über v und aktueller Zeiger" className="block">
        <defs>
          {head(`${id}a`, "var(--c-e)")}
          {head(`${id}b`, "var(--c-2)")}
        </defs>
        <line x1={X(RE[0])} x2={X(RE[1])} y1={Y(0)} y2={Y(0)} style={{ stroke: "var(--axis)" }} />
        <line x1={X(0)} x2={X(0)} y1={Y(IM[1])} y2={Y(IM[0])} style={{ stroke: "var(--axis)" }} />
        <text x={X(RE[1]) - 2} y={Y(0) - 6} textAnchor="end" fontSize={fs} style={{ fill: "var(--fg-2)" }}>
          Re
        </text>
        <text x={X(0) + 6} y={Y(IM[1]) + 12} fontSize={fs} style={{ fill: "var(--fg-2)" }}>
          Im
        </text>
        {[0.5, 1].map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={Y(0) - 4} y2={Y(0) + 4} style={{ stroke: "var(--axis)" }} />
            <text x={X(t) + 3} y={Y(0) + 16} fontSize={fs} style={{ fill: "var(--fg-2)" }}>
              {t === 1 ? "1" : "½"}
            </text>
          </g>
        ))}
        <path d={arc.join("")} style={{ fill: "none", stroke: "var(--fg-3)", strokeDasharray: "4 4" }} />
        <text x={X(Math.cos(0.4)) + 4} y={Y(0.39)} fontSize={fs} style={{ fill: "var(--fg-3)" }}>
          |E/E₀| = 1
        </text>
        <path d={path} style={{ fill: "none", stroke: "var(--c-7)", strokeWidth: 1.3, strokeOpacity: 0.85 }} />
        <text x={X(1.02)} y={Y(-0.3)} textAnchor="middle" fontSize={fs} style={{ fill: "var(--fg-2)" }}>
          v ≪ 0: frei
        </text>
        <text x={X(0.02)} y={Y(-0.3)} textAnchor="middle" fontSize={fs} style={{ fill: "var(--fg-2)" }}>
          v ≫ 0: Schatten
        </text>
        {/* Zerlegung nach (10.2): E/E0 = ½ − e^{−jπ/4}(C + jS)/√2 */}
        <line x1={X(0.5)} y1={Y(0)} x2={X(E.re)} y2={Y(E.im)} markerEnd={`url(#${id}b)`} style={{ stroke: "var(--c-2)", strokeWidth: 1.6 }} />
        <line x1={X(0)} y1={Y(0)} x2={X(E.re)} y2={Y(E.im)} markerEnd={`url(#${id}a)`} style={{ stroke: "var(--c-e)", strokeWidth: 2.6 }} />
        <circle cx={X(0.5)} cy={Y(0)} r={3.5} style={{ fill: "var(--fg)" }} />
        <circle cx={X(E.re)} cy={Y(E.im)} r={4} style={{ fill: "var(--surface)", stroke: "var(--c-e)", strokeWidth: 2 }} />
      </svg>
    </div>
  );
}

/** Fresnelintegrale (10.3) und E/E0 (10.2) als Zeiger in der komplexen Ebene. */
export function FresnelPhasor() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [v0, setV0] = useState(-2.4);
  const { t, reset } = useAnimationTime({ playing, speed: 0.8, ref });
  // Dreieckswelle zwischen −VMAX und +VMAX, stetig ab v0
  const p = (((v0 + VMAX + t) % (4 * VMAX)) + 4 * VMAX) % (4 * VMAX);
  const v = playing ? (p < 2 * VMAX ? p - VMAX : 3 * VMAX - p) : v0;
  const { C, S } = fresnelCS(v);
  const E = knifeEdgeE(v);
  const mag = abs(E);

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <ComplexPlane v={v} />
      <Plot
        height={220}
        ariaLabel="Fresnelintegrale C(v) und S(v) über v mit Markierung des aktuellen Werts"
        x={{ domain: [-VMAX, VMAX], label: "v" }}
        y={{ domain: [-0.85, 0.85], label: "C(v), S(v)" }}
        series={[
          { fn: (x) => fresnelCS(x).C, color: "var(--c-3)", label: "C(v)" },
          { fn: (x) => fresnelCS(x).S, color: "var(--c-4)", label: "S(v)", dash: "6 4" },
        ]}
        legendPosition="top-left"
        vlines={[{ at: v, color: "var(--fg-3)", dash: "2 3" }]}
        markers={[
          { x: v, y: C, color: "var(--c-3)" },
          { x: v, y: S, color: "var(--c-4)" },
        ]}
        hoverFormatX={(x) => fmtFixed(x, 2)}
        hoverFormatY={(y) => fmtFixed(y, 4)}
      />
      <Controls cols={1}>
        <Slider
          label={<M>v</M>}
          value={v}
          onChange={(x) => {
            setPlaying(false);
            setV0(x);
          }}
          min={-VMAX}
          max={VMAX}
          step={0.01}
          format={(x) => fmtFixed(x, 2)}
        />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton
          playing={playing}
          onToggle={() => {
            if (playing) setV0(v);
            else reset();
            setPlaying(!playing);
          }}
        />
        <Readout
          items={[
            { label: <M>{String.raw`C(v)`}</M>, value: fmtFixed(C, 4), color: "var(--c-3)" },
            { label: <M>{String.raw`S(v)`}</M>, value: fmtFixed(S, 4), color: "var(--c-4)" },
            { label: <M>{String.raw`E/E_0`}</M>, value: `${fmtFixed(E.re, 3)} ${E.im < 0 ? "−" : "+"} j${fmtFixed(Math.abs(E.im), 3)}`, color: "var(--c-e)" },
            { label: <M>{String.raw`20\log|E/E_0|`}</M>, value: `${fmtFixed(20 * Math.log10(mag), 2)} dB` },
          ]}
        />
      </div>
    </div>
  );
}
