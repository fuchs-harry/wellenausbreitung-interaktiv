"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { clamp } from "@/lib/math";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { clearanceV, detour, ellipsoidHalfWidth, fresnelRadius, knifeEdgeDb, wavelength } from "./physics";
import { lenLabel, r2 } from "./util";

const H = 230;
const Y_LOS = 72;
const PXR = 46; // Pixel pro r (Vertikale auf den Radius r normiert, stark überhöht)
const Y_GROUND = 214;
const Q_MIN = (10 - Y_LOS) / PXR;
const Q_MAX = (Y_GROUND - 8 - Y_LOS) / PXR;

/** Strecke S–E mit 1. Fresnel-Ellipsoid und Hindernis in der Mitte (Folie 63). h per Ziehen. */
function Geometry({ d, lam, h, onH }: { d: number; lam: number; h: number; onH: (h: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: H });
  const drag = useRef(false);
  const r = fresnelRadius(d, lam);
  const xl = 34;
  const xr = Math.max(xl + 80, width - 34);
  const xm = (xl + xr) / 2;
  const q = h / r;
  const yTip = Y_LOS + clamp(q, Q_MIN, Q_MAX) * PXR;
  const toH = (py: number) => clamp((py - Y_LOS) / PXR, Q_MIN, Q_MAX) * r;

  const N = 120;
  const up: string[] = [];
  const lo: string[] = [];
  for (let i = 0; i <= N; i++) {
    const x = xl + ((xr - xl) * i) / N;
    const y = (ellipsoidHalfWidth(((x - xl) / (xr - xl)) * d, d, lam) / r) * PXR;
    up.push(`${i ? "L" : "M"}${r2(x)},${r2(Y_LOS - y)}`);
    lo.unshift(`L${r2(x)},${r2(Y_LOS + y)}`);
  }
  const ground: string[] = [`M0,${H}`];
  for (let x = 0; x <= width; x += 6) ground.push(`L${x},${r2(Y_GROUND - 5 * Math.sin(x / 37) - 3 * Math.sin(x / 13 + 1))}`);
  ground.push(`L${r2(width)},${H} Z`);
  const yr = Y_LOS - (ellipsoidHalfWidth(d / 2, d, lam) / r) * PXR;

  return (
    <div ref={ref} className="w-full" style={{ height: H }}>
      <svg
        width={width}
        height={H}
        role="img"
        aria-label="Funkstrecke zwischen S und E mit erstem Fresnel-Ellipsoid und einem Hindernis in der Streckenmitte, dessen Höhe sich ziehen lässt"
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
        <path d={ground.join("")} style={{ fill: "var(--surface-2)", stroke: "var(--fg-3)" }} />
        <path d={`${up.join("")}${lo.join("")}Z`} style={{ fill: "var(--c-1)", fillOpacity: 0.1, stroke: "var(--c-1)", strokeWidth: 1.6 }} />
        <text x={r2(xl + (xr - xl) * 0.22)} y={r2(Y_LOS - PXR * 0.95)} textAnchor="middle" fontSize={12} style={{ fill: "var(--c-1)" }}>
          1. Fresnel-Ellipsoid
        </text>
        {/* Masten */}
        {[xl, xr].map((x) => (
          <line key={x} x1={r2(x)} x2={r2(x)} y1={Y_LOS} y2={Y_GROUND} style={{ stroke: "var(--fg-2)", strokeWidth: 2 }} />
        ))}
        {/* Hindernis */}
        <path d={`M${r2(xm - 30)},${Y_GROUND + 4} L${r2(xm)},${r2(yTip)} L${r2(xm + 30)},${Y_GROUND + 4} Z`} style={{ fill: "var(--fg-2)" }} />
        <circle cx={r2(xm)} cy={r2(yTip)} r={6} style={{ fill: "var(--surface)", stroke: "var(--accent)", strokeWidth: 2 }} />
        {/* Umweg über die Spitze */}
        <polyline points={`${xl},${Y_LOS} ${r2(xm)},${r2(yTip)} ${r2(xr)},${Y_LOS}`} style={{ fill: "none", stroke: "var(--c-2)", strokeWidth: 1.2 }} />
        {/* Sichtlinie und d */}
        <line x1={xl} x2={r2(xr)} y1={Y_LOS} y2={Y_LOS} style={{ stroke: "var(--fg)", strokeDasharray: "6 4" }} />
        <text x={r2(xm)} y={14} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
          d = {lenLabel(d, fmt)}
        </text>
        {/* r und h */}
        <g style={{ stroke: "var(--fg)", fill: "var(--fg)" }}>
          <line x1={r2(xm - 46)} x2={r2(xm - 46)} y1={Y_LOS} y2={r2(yr + 6)} strokeWidth={1.4} />
          <path d={`M${r2(xm - 46)},${r2(yr)} l-4,7 h8 Z`} />
          {Math.abs(yTip - Y_LOS) > 8 && (
            <>
              <line x1={r2(xm + 46)} x2={r2(xm + 46)} y1={Y_LOS} y2={r2(yTip + (yTip > Y_LOS ? -6 : 6))} strokeWidth={1.4} />
              <path d={`M${r2(xm + 46)},${r2(yTip)} l-4,${yTip > Y_LOS ? -7 : 7} h8 Z`} />
              <line x1={r2(xm + 4)} x2={r2(xm + 52)} y1={r2(yTip)} y2={r2(yTip)} strokeDasharray="2 2" strokeWidth={1} />
            </>
          )}
        </g>
        <text x={r2(xm - 52)} y={r2((Y_LOS + yr) / 2 + 4)} textAnchor="end" fontSize={13} style={{ fill: "var(--fg)" }}>
          r
        </text>
        <text x={r2(xm + 54)} y={r2((Y_LOS + yTip) / 2 + 4)} fontSize={13} style={{ fill: "var(--fg)" }}>
          h = {fmtFixed(h, 1)} m
        </text>
        <text x={xl} y={Y_LOS - 10} textAnchor="middle" fontSize={13} fontWeight={600} style={{ fill: "var(--fg)" }}>
          S
        </text>
        <text x={r2(xr)} y={Y_LOS - 10} textAnchor="middle" fontSize={13} fontWeight={600} style={{ fill: "var(--fg)" }}>
          E
        </text>
      </svg>
    </div>
  );
}

/** Freiraum über einem Hindernis in der Streckenmitte: α = 20 log|E/E0| über h/r (Folie 63). */
export function FresnelEllipsoid() {
  const [d, setD] = useState(10e3);
  const [f, setF] = useState(2e9);
  const [h, setH] = useState(6);

  const lam = wavelength(f);
  const r = fresnelRadius(d, lam);
  const q = h / r;
  const v = clearanceV(h, d, lam);
  const alpha = knifeEdgeDb(v);
  const dd = detour(d / 2, h, d) / lam;

  return (
    <div className="flex flex-col gap-4">
      <Geometry d={d} lam={lam} h={h} onH={(x) => setH(Math.round(x * 10) / 10)} />
      <Plot
        height={260}
        ariaLabel="Dämpfung alpha in dB über h/r für ein Hindernis in der Streckenmitte"
        x={{ domain: [-1.5, 3], label: "h / r" }}
        y={{ domain: [-20, 4], label: "α = 20 log|E/E₀| in dB" }}
        series={[{ fn: (x) => knifeEdgeDb(clearanceV(x * r, d, lam)), color: "var(--c-e)", label: "α", samples: 450 }]}
        legend={false}
        hlines={[{ at: -6.02, label: "−6 dB", color: "var(--fg-3)" }]}
        vlines={[
          { at: 0, color: "var(--fg-3)" },
          { at: 1, color: "var(--c-1)", label: "h = r" },
        ]}
        markers={q >= -1.5 && q <= 3 ? [{ x: q, y: alpha, color: "var(--c-e)" }] : []}
        hoverFormatX={(x) => fmtFixed(x, 2)}
        hoverFormatY={(y) => `${fmtFixed(y, 2)} dB`}
        under={({ sx, h: ph }) => (
          <rect x={r2(sx(1))} y={0} width={r2(sx(3) - sx(1))} height={r2(ph)} style={{ fill: "var(--c-1)", fillOpacity: 0.07 }} />
        )}
      >
        {({ sx, sy }) => (
          <text x={r2(sx(2.95))} y={r2(sy(-17))} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
            1. Fresnelzone frei
          </text>
        )}
      </Plot>
      <Controls cols={3}>
        <Slider label="Streckenlänge d" value={d} onChange={setD} min={500} max={5e4} log format={(x) => lenLabel(x, fmt)} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={3e8} max={3e10} log format={(x) => fmtSI(x, "Hz")} />
        <Slider label="Freiraum h" value={h} onChange={setH} min={-40} max={80} step={0.1} format={(x) => `${fmtFixed(x, 1)} m`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`r \doteq \sqrt{d\lambda/4}`}</M>, value: `${fmt(r, 3)} m` },
          { label: <M>{String.raw`h/r`}</M>, value: fmtFixed(q, 2) },
          { label: <M>v</M>, value: fmtFixed(v, 3) },
          { label: <M>{String.raw`\alpha`}</M>, value: `${fmtFixed(alpha, 2)} dB` },
          { label: <M>{String.raw`\Delta d`}</M>, value: `${fmtFixed(dd, 3)} λ` },
        ]}
      />
    </div>
  );
}
