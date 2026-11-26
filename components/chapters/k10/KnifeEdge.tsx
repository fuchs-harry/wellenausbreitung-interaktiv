"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { clamp } from "@/lib/math";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { abs } from "@/lib/complex";
import { fresnelV, knifeEdgeDb, knifeEdgeE, wavelength } from "./physics";
import { r2 } from "./util";

const H_MAX = 0.3; // ±30 cm Schirmhöhe
const LAB = { f: 10e9, ds: 0.91, de: 0.525 };
const V_DOM: [number, number] = [-5, 5];

/** Aufbau: Sender – Schirm (Kante in Höhe h über der Sichtlinie) – Empfänger. h per Ziehen. */
function Geometry({ h, ds, de, onH }: { h: number; ds: number; de: number; onH: (h: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: 200 });
  const H = 200;
  const xl = 46;
  const xr = Math.max(xl + 60, width - 46);
  const yLos = 104;
  const pxPerM = 80 / H_MAX;
  const xs = xl + ((xr - xl) * ds) / (ds + de);
  const yEdge = yLos - h * pxPerM;
  const toH = (py: number) => clamp(Math.round(((yLos - py) / pxPerM) * 200) / 200, -H_MAX, H_MAX);
  const drag = useRef(false);
  const yAt = (x: number) => yLos + ((yEdge - yLos) * (x - xl)) / (xs - xl); // Strahl Sender → Kante
  return (
    <div ref={ref} className="w-full" style={{ height: H }}>
      <svg
        width={width}
        height={H}
        role="img"
        aria-label="Aufbau mit Sender, Schirm und Empfänger; die Schirmkante lässt sich vertikal ziehen"
        className="block select-none"
        style={{ touchAction: "none", cursor: "ns-resize" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = true;
          onH(toH(e.clientY - e.currentTarget.getBoundingClientRect().top));
        }}
        onPointerMove={(e) => {
          if (drag.current) onH(toH(e.clientY - e.currentTarget.getBoundingClientRect().top));
        }}
        onPointerUp={() => {
          drag.current = false;
        }}
      >
        {/* geometrischer Schatten hinter der Kante */}
        <polygon
          points={`${r2(xs)},${r2(yEdge)} ${r2(xr + 30)},${r2(yAt(xr + 30))} ${r2(xr + 30)},${H} ${r2(xs)},${H}`}
          style={{ fill: "var(--fg-3)", fillOpacity: 0.1 }}
        />
        <line x1={xl} x2={r2(xr + 30)} y1={yLos} y2={r2(yAt(xr + 30))} style={{ stroke: "var(--fg-3)", strokeDasharray: "2 4" }} />
        {/* Sichtverbindung */}
        <line x1={xl} x2={xr} y1={yLos} y2={yLos} style={{ stroke: "var(--fg-2)", strokeDasharray: "6 4" }} />
        {/* Abstände */}
        <g style={{ stroke: "var(--fg-3)" }}>
          <line x1={xl} x2={r2(xs)} y1={22} y2={22} />
          <line x1={r2(xs)} x2={xr} y1={22} y2={22} />
          {[xl, xs, xr].map((x, i) => (
            <line key={i} x1={r2(x)} x2={r2(x)} y1={16} y2={28} />
          ))}
        </g>
        <text x={r2((xl + xs) / 2)} y={16} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
          dₛ = {fmt(ds * 100, 3)} cm
        </text>
        <text x={r2((xs + xr) / 2)} y={16} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
          dₑ = {fmt(de * 100, 3)} cm
        </text>
        {/* Schirm */}
        <rect x={r2(xs - 4)} y={r2(yEdge)} width={8} height={r2(H - yEdge)} style={{ fill: "var(--conductor)", stroke: "var(--fg-2)" }} />
        <circle cx={r2(xs)} cy={r2(yEdge)} r={7} style={{ fill: "var(--surface)", stroke: "var(--accent)", strokeWidth: 2 }} />
        {/* h-Pfeil */}
        {Math.abs(h) > 0.004 && (
          <g style={{ stroke: "var(--fg)", fill: "var(--fg)" }}>
            <line x1={r2(xs + 16)} x2={r2(xs + 16)} y1={yLos} y2={r2(yEdge)} strokeWidth={1.5} />
            <path d={`M${r2(xs + 16)},${r2(yEdge)} l-4,${h > 0 ? 7 : -7} h8 Z`} />
            <line x1={r2(xs + 6)} x2={r2(xs + 26)} y1={r2(yEdge)} y2={r2(yEdge)} strokeDasharray="2 2" strokeWidth={1} />
          </g>
        )}
        <text
          x={r2(xr - xs > 150 ? xs + 24 : xs - 12)}
          y={r2((yLos + yEdge) / 2 + 4)}
          textAnchor={xr - xs > 150 ? "start" : "end"}
          fontSize={13}
          style={{ fill: "var(--fg)" }}
        >
          h = {fmtFixed(h * 100, 1)} cm
        </text>
        {/* Sender / Empfänger */}
        <circle cx={xl} cy={yLos} r={5} style={{ fill: "var(--fg)" }} />
        <circle cx={xr} cy={yLos} r={5} style={{ fill: "var(--fg)" }} />
        <text x={xl} y={yLos - 12} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
          Sender
        </text>
        <text x={xr} y={yLos - 12} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
          Empfänger
        </text>
        <text x={r2(xs - 10)} y={H - 8} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
          Schirm
        </text>
      </svg>
    </div>
  );
}

/** Knife-Edge: Geometrie → v (10.4) → 20 log|E/E0| (10.2) mit C, S aus (10.3). */
export function KnifeEdge() {
  const [f, setF] = useState(LAB.f);
  const [ds, setDs] = useState(LAB.ds);
  const [de, setDe] = useState(LAB.de);
  const [h, setH] = useState(0.05);

  const lam = wavelength(f);
  const v = fresnelV(h, lam, ds, de);
  const E = knifeEdgeE(v);
  const dB = 20 * Math.log10(abs(E));
  const vShown = clamp(v, V_DOM[0], V_DOM[1]);
  const isLab = f === LAB.f && ds === LAB.ds && de === LAB.de;

  return (
    <div className="flex flex-col gap-4">
      <Geometry h={h} ds={ds} de={de} onH={setH} />
      <Plot
        height={280}
        ariaLabel="20 log |E/E0| über v nach Gl. 10.2 mit Markierung des aktuellen Werts"
        x={{ domain: V_DOM, label: "v" }}
        y={{ domain: [-30, 4], label: "20 log|E/E₀| in dB" }}
        series={[{ fn: knifeEdgeDb, color: "var(--c-e)", label: "20 log|E/E₀|", samples: 500 }]}
        legend={false}
        hlines={[{ at: -6.02, label: "−6 dB", color: "var(--fg-3)" }]}
        vlines={[{ at: 0, color: "var(--fg-3)" }]}
        markers={[{ x: vShown, y: knifeEdgeDb(vShown), color: "var(--c-e)", label: Math.abs(v) > 5 ? `v = ${fmt(v, 3)}` : undefined }]}
        hoverFormatX={(x) => fmt(x, 3)}
        hoverFormatY={(y) => `${fmtFixed(y, 2)} dB`}
        under={({ sx, sy, h: ph }) => (
          <g>
            <rect x={r2(sx(0))} y={0} width={r2(sx(5) - sx(0))} height={r2(ph)} style={{ fill: "var(--fg-3)", fillOpacity: 0.08 }} />
            <text x={r2(sx(4.8))} y={r2(sy(1.2))} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              Kante über Sichtlinie (h &gt; 0)
            </text>
            <text x={r2(sx(-4.8))} y={r2(sy(-27))} fontSize={12} style={{ fill: "var(--fg-2)" }}>
              Sichtlinie frei (h &lt; 0)
            </text>
          </g>
        )}
      />
      <Controls cols={2}>
        <Slider label="Kantenhöhe h" value={h} onChange={setH} min={-H_MAX} max={H_MAX} step={0.005} format={(x) => `${fmtFixed(x * 100, 1)} cm`} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e9} max={3e10} log format={(x) => fmtSI(x, "Hz")} />
        <Slider label={<M>{String.raw`d_s`}</M>} value={ds} onChange={setDs} min={0.2} max={2} step={0.005} format={(x) => `${fmt(x * 100, 3)} cm`} />
        <Slider label={<M>{String.raw`d_e`}</M>} value={de} onChange={setDe} min={0.2} max={2} step={0.005} format={(x) => `${fmt(x * 100, 3)} cm`} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          active={isLab}
          onClick={() => {
            setF(LAB.f);
            setDs(LAB.ds);
            setDe(LAB.de);
          }}
        >
          Laborversuch (10 GHz)
        </Button>
        <Readout
          items={[
            { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
            { label: <M>v</M>, value: fmtFixed(v, 3) },
            { label: <M>{String.raw`|E/E_0|`}</M>, value: fmtFixed(abs(E), 3) },
            { label: <M>{String.raw`20\log|E/E_0|`}</M>, value: `${fmtFixed(dB, 2)} dB` },
          ]}
        />
      </div>
    </div>
  );
}
