"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { fiberLossDb, freeSpaceLossDb } from "./physics";
import { fmtDbVal, fmtNum, px2 } from "./util";

/**
 * FK 1 / FK 2: Entfernung schrittweise verdoppeln. Glasfaser (Folie 10: α r) — der dB-Wert verdoppelt sich;
 * Freiraum (Folie 10: −10 log(1 m²/4πr²)) — der dB-Wert wächst jedes Mal um denselben Betrag.
 */
export function DistanceDoubling() {
  const wrap = useRef<HTMLDivElement>(null);
  const { width } = useSize(wrap, { width: 640, height: 300 });
  const [r0, setR0] = useState(10);
  const [n, setN] = useState(8);

  const idx = Array.from({ length: n + 1 }, (_, i) => i);
  const rr = idx.map((i) => r0 * 2 ** i); // km
  const fib = rr.map((r) => fiberLossDb(r)); // Folie 10: α r
  const fre = rr.map((r) => freeSpaceLossDb(r * 1000)); // Folie 10: −10 log(1 m²/4πr²)
  const ymax = Math.max(160, Math.ceil((fre[n] * 1.3) / 20) * 20);
  const step = width < 520 ? 2 : 1;
  const ticks = idx.filter((i) => i % step === 0);

  const dFree = n > 0 ? fre[n] - fre[n - 1] : NaN;
  const kx = n > 0 ? fib[n] / fib[n - 1] : NaN;

  return (
    <div ref={wrap} className="flex flex-col gap-4">
      <Plot
        height={320}
        x={{
          domain: [-0.6, n + 0.6],
          label: "Entfernung r in km (jeweils verdoppelt)",
          ticks,
          tickFormat: (i) => fmtNum(r0 * 2 ** Math.round(i), 3),
        }}
        y={{ domain: [0, ymax], label: "Dämpfung in dB" }}
        legend={false}
        series={[
          { points: idx.map((i) => [i, fib[i]] as [number, number]), color: "var(--c-1)", label: "Glasfaser α r", width: 0 },
          { points: idx.map((i) => [i, fre[i]] as [number, number]), color: "var(--c-2)", label: "Freiraum", width: 0 },
        ]}
        hoverFormatX={(i) => `r = ${fmtNum(r0 * 2 ** clampIdx(i, n), 4)} km`}
        hoverFormatY={(v) => fmtDbVal(v, 1)}
        ariaLabel="Balkendiagramm: Dämpfung in dB bei schrittweise verdoppelter Entfernung, Glasfaser und Freiraum."
        under={({ sx: sx0, sy: sy0 }) => {
          const sx = (v: number) => px2(sx0(v));
          const sy = (v: number) => px2(sy0(v));
          const pitch = sx(1) - sx(0);
          const bw = Math.min(18, pitch * 0.36);
          return (
            <g>
              {idx.map((i) => (
                <g key={i}>
                  <rect
                    x={sx(i) - bw - 1}
                    y={sy(Math.min(fib[i], ymax))}
                    width={bw}
                    height={Math.max(0, sy(0) - sy(Math.min(fib[i], ymax)))}
                    style={{ fill: "var(--c-1)", fillOpacity: 0.8 }}
                  />
                  <rect
                    x={sx(i) + 1}
                    y={sy(fre[i])}
                    width={bw}
                    height={Math.max(0, sy(0) - sy(fre[i]))}
                    style={{ fill: "var(--c-2)", fillOpacity: 0.8 }}
                  />
                  {fib[i] > ymax && pitch > 22 && (
                    <text x={sx(i) - bw / 2 - 1} y={12} textAnchor="middle" fontSize={10} style={{ fill: "var(--surface)" }}>
                      ↑
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        }}
      >
        {({ sx: sx0, sy: sy0 }) => {
          const sx = (v: number) => px2(sx0(v));
          const sy = (v: number) => px2(sy0(v));
          const pitch = sx(1) - sx(0);
          const bw = Math.min(18, pitch * 0.36);
          if (pitch < 26) return null;
          return (
            <g pointerEvents="none">
              {idx.map((i) =>
                i === 0 ? null : (
                  <g key={i}>
                    <text x={sx(i) + 1 + bw / 2} y={sy(fre[i]) - 5} textAnchor="middle" fontSize={10} style={{ fill: "var(--c-2)" }}>
                      +6
                    </text>
                    {fib[i] < ymax * 0.93 && (
                      <text
                        x={sx(i) - 1 - bw / 2}
                        y={sy(fib[i]) - 5}
                        textAnchor="middle"
                        fontSize={10}
                        style={{ fill: "var(--c-1)" }}
                      >
                        ×2
                      </text>
                    )}
                  </g>
                ),
              )}
            </g>
          );
        }}
      </Plot>
      <Legend
        items={[
          { label: "Glasfaser α r (×2 pro Verdopplung)", color: "var(--c-1)" },
          { label: "Freiraum −10 log(1 m²/4πr²) (+6 dB pro Verdopplung)", color: "var(--c-2)" },
        ]}
      />
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        <Segmented
          label={<>Startentfernung <M>{String.raw`r_0`}</M></>}
          value={r0}
          onChange={setR0}
          options={[
            { value: 1, label: "1 km" },
            { value: 10, label: "10 km" },
            { value: 100, label: "100 km" },
          ]}
        />
        <Slider label="Anzahl der Verdopplungen" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={12} step={1} format={(v) => String(Math.round(v))} />
      </div>
      <Readout
        items={[
          { label: "letzte Entfernung", value: `${fmtNum(rr[n], 4)} km` },
          { label: "Glasfaser", value: `${fmtDbVal(fib[n], fib[n] < 10 ? 1 : 0)}  (×${fmt(kx, 3)})`, color: "var(--c-1)" },
          { label: "Freiraum", value: `${fmtDbVal(fre[n], 1)}  (+${fmt(dFree, 3)} dB)`, color: "var(--c-2)" },
          { label: "Zuwachs pro Verdopplung", value: <>Freiraum <M>{String.raw`10\log 4 \approx 6\,\mathrm{dB}`}</M></> },
        ]}
      />
    </div>
  );
}

function clampIdx(i: number, n: number) {
  return Math.max(0, Math.min(n, Math.round(i)));
}
