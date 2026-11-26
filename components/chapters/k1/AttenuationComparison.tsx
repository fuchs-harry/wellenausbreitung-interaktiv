"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { clamp } from "@/lib/math";
import { ALPHA_GLASFASER, crossoverKm, fiberLossDb, freeLoss, type FreeRef, TABLE_ROWS, freeSpaceLossDb } from "./physics";
import { fmtDbVal, fmtKmTick, fmtNum, px2 } from "./util";

const X_MIN = 1e-3;
const X_MAX = 1e4;
/** round log-derived values so server and client hand identical numbers to <Plot> */
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/**
 * Dämpfungsvergleich Glasfaser ↔ Freiraum (Folie 10, Tabelle) und
 * "relative signal power versus propagation distance" (Folie 21).
 */
export function AttenuationComparison() {
  const [rKm, setRKm] = useState(100);
  const [ref, setRef] = useState<FreeRef>("tabelle");

  const rx = Number(crossoverKm(ref).toPrecision(5)); // numerisch: α r = Freiraumdämpfung
  const fiber = fiberLossDb(rKm); // Folie 10: α r
  const free = freeLoss(rKm * 1000, ref); // Folie 10 bzw. Folie 21
  const diff = fiber - free;

  const tableMarkers =
    ref === "tabelle"
      ? TABLE_ROWS.map((row) => ({ x: row.rKm, y: r6(-freeSpaceLossDb(row.rKm * 1000)), color: "var(--c-2)", r: 3.5 }))
      : [];

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="Bezug der Freiraumkurve"
        value={ref}
        onChange={setRef}
        options={[
          { value: "tabelle", label: "1 m²-Fläche (Tabelle, Folie 10)" },
          { value: "diagramm", label: "0 dB bei 1 m (Diagramm, Folie 21)" },
        ]}
      />
      <Plot
        height={340}
        x={{ domain: [X_MIN, X_MAX], log: true, label: "Entfernung r in km", tickFormat: fmtKmTick }}
        y={{ domain: [-180, 0], label: "rel. Signalleistung in dB", ticks: [-180, -160, -140, -120, -100, -80, -60, -40, -20, 0] }}
        series={[
          { fn: (r) => -fiberLossDb(r), color: "var(--c-1)", label: "Glasfaser", samples: 700 },
          { fn: (r) => -freeLoss(r * 1000, ref), color: "var(--c-2)", label: "Freiraum" },
        ]}
        markers={[
          ...tableMarkers,
          { x: rKm, y: -fiber, color: "var(--c-1)", r: 5.5 },
          { x: rKm, y: r6(-free), color: "var(--c-2)", r: 5.5 },
        ]}
        hoverFormatX={(r) => `${fmtNum(r, 3)} km`}
        hoverFormatY={(v) => fmtDbVal(v, 1)}
        onPointerData={(x) => setRKm(clamp(x, X_MIN, X_MAX))}
        ariaLabel="Relative Signalleistung in dB über der Entfernung (logarithmische Achse) für Glasfaser mit 0,2 dB/km und für Freiraumausbreitung vom Isotropstrahler."
        under={({ sx: sx0, sy: sy0, w }) => {
          const sx = (v: number) => px2(sx0(v));
          const sy = (v: number) => px2(sy0(v));
          return (
          <g>
            <line x1={sx(rx)} x2={sx(rx)} y1={0} y2={sy(-180)} style={{ stroke: "var(--fg-2)", strokeDasharray: "4 4" }} />
            <rect x={sx(rx)} y={0} width={Math.max(0, w - sx(rx))} height={sy(-180)} style={{ fill: "var(--c-2)", fillOpacity: 0.06 }} />
            <text x={sx(rx) - 6} y={sy(-154)} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              {`r× ≈ ${fmtNum(rx, 3)} km`}
            </text>
            <text x={sx(rx) - 6} y={sy(-172)} textAnchor="end" fontSize={11} style={{ fill: "var(--fg-3)" }}>
              ← Glasfaser besser
            </text>
            <text
              x={w - sx(rx) > 110 ? sx(rx) + 6 : w - 4}
              y={sy(-62)}
              textAnchor={w - sx(rx) > 110 ? "start" : "end"}
              fontSize={11}
              style={{ fill: "var(--fg-3)" }}
            >
              Freiraum besser →
            </text>
          </g>
          );
        }}
      />
      <Slider
        label={<>Entfernung <M>{String.raw`r`}</M> (oder in das Diagramm klicken)</>}
        value={rKm}
        onChange={setRKm}
        min={X_MIN}
        max={X_MAX}
        log
        format={(v) => `${fmtNum(v, 3)} km`}
      />
      <Readout
        items={[
          { label: <>Glasfaserdämpfung <M>{String.raw`\alpha r`}</M></>, value: fmtDbVal(fiber, fiber < 1 ? 3 : 1), color: "var(--c-1)" },
          { label: "Freiraumdämpfung", value: fmtDbVal(free, 1), color: "var(--c-2)" },
          { label: "Differenz Glasfaser − Freiraum", value: fmtDbVal(diff, 1) },
          { label: "weniger Dämpfung", value: diff < 0 ? "Glasfaser" : "Freiraum" },
        ]}
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm tabular-nums">
          <thead>
            <tr className="border-b border-border text-left text-fg-2">
              <th className="py-1.5 pr-3 font-medium">
                Entfernung <M>{String.raw`r`}</M>
              </th>
              <th className="py-1.5 pr-3 text-right font-medium">
                Glasfaser <M>{String.raw`\alpha r`}</M>
              </th>
              <th className="py-1.5 pr-3 text-right font-medium">
                Freiraum <M>{String.raw`-10\log(1\,\mathrm{m^2}/4\pi r^2)`}</M>
              </th>
              <th className="py-1.5 text-right font-medium">berechnet</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_ROWS.map((row) => {
              const active = Math.abs(Math.log10(rKm / row.rKm)) < 0.05;
              return (
                <tr
                  key={row.rKm}
                  onClick={() => setRKm(row.rKm)}
                  className={`cursor-pointer border-b border-border/60 hover:bg-surface-2 ${active ? "bg-accent-soft" : ""}`}
                >
                  <td className="py-1.5 pr-3 font-mono">{fmtNum(row.rKm)} km</td>
                  <td className="py-1.5 pr-3 text-right font-mono" style={{ color: "var(--c-1)" }}>
                    {row.fiber}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono" style={{ color: "var(--c-2)" }}>
                    {row.free}
                  </td>
                  <td className="py-1.5 text-right font-mono text-fg-2">
                    {fmtDbVal(fiberLossDb(row.rKm), row.rKm < 10 ? 1 : 0)} / {fmtDbVal(freeSpaceLossDb(row.rKm * 1000), 2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-1 text-xs text-fg-3">
          Tabelle von Folie 10 (α = {String(ALPHA_GLASFASER).replace(".", ",")} dB/km). Zeile anklicken setzt r. Im Diagramm-Bezug
          (Folie 21) liegt die Freiraumkurve um 10 log(4π) ≈ 11 dB höher als die Tabellenwerte.
        </div>
      </div>
    </div>
  );
}
