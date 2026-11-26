"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { EPS0, ERDBODEN, SIGMA, lossFactor, omega } from "./physics";
import { decadeTicks, fmtHz, r2 } from "./util";

const F_DOMAIN: [number, number] = [1e3, 1e10];

/** Abb. 1: Verlustfaktor s = σ/(ωε) über der Frequenz – Quasileiter oder Quasidielektrikum? */
export function RegimeMap() {
  const [sigma, setSigma] = useState<number>(ERDBODEN.sigma);
  const [epsR, setEpsR] = useState<number>(ERDBODEN.epsR);
  const [f, setF] = useState(2e5);

  const eps = epsR * EPS0;
  const s = (fv: number) => lossFactor(sigma, eps, omega(fv)); // S. 53: s = σ/(ωε)
  const sHere = s(f);
  const f1 = sigma / (2 * Math.PI * eps); // Frequenz mit s = 1

  // y-Bereich so wählen, dass die Kurve und die Linie s = 1 sichtbar sind
  const sHi = s(F_DOMAIN[0]);
  const sLo = s(F_DOMAIN[1]);
  const yDom: [number, number] = [
    10 ** Math.floor(Math.log10(Math.min(sLo / 2, 1e-2))),
    10 ** Math.ceil(Math.log10(Math.max(sHi * 2, 1e2))),
  ];

  const kind = sHere > 10 ? "Quasileiter (s ≫ 1)" : sHere < 0.1 ? "Quasidielektrikum (s ≪ 1)" : "Übergangsbereich (s ≈ 1)";

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        ariaLabel="Verlustfaktor s über der Frequenz in doppelt logarithmischer Darstellung mit den Bereichen Quasileiter und Quasidielektrikum"
        x={{ domain: F_DOMAIN, log: true, label: "f", ticks: decadeTicks(F_DOMAIN[0], F_DOMAIN[1], 4), tickFormat: fmtHz }}
        y={{ domain: yDom, log: true, label: "s = σ/(ωε)", ticks: decadeTicks(yDom[0], yDom[1], 6), tickFormat: (v) => fmt(v, 2) }}
        series={[{ fn: s, color: "var(--c-1)", label: "s(f)" }]}
        legend={false}
        hlines={[{ at: 1, color: "var(--fg-2)", label: "s = 1" }]}
        vlines={f1 > F_DOMAIN[0] && f1 < F_DOMAIN[1] ? [{ at: f1, color: "var(--fg-3)" }] : []}
        markers={[{ x: f, y: sHere, color: "var(--c-1)" }]}
        hoverFormatX={fmtHz}
        hoverFormatY={(v) => fmt(v, 3)}
        under={({ sx, sy, w, h }) => {
          const y1 = r2(Math.min(h, Math.max(0, sy(1))));
          return (
            <g>
              <rect x={0} y={0} width={r2(w)} height={y1} style={{ fill: "var(--conductor)", fillOpacity: 0.28 }} />
              <rect x={0} y={y1} width={r2(w)} height={r2(Math.max(0, h - y1))} style={{ fill: "var(--medium-2)", fillOpacity: 0.9 }} />
              <text x={r2(w - 8)} y={18} fontSize={12} textAnchor="end" style={{ fill: "var(--fg-2)" }}>
                s ≫ 1: Quasileiter
              </text>
              <text x={8} y={r2(h - 10)} fontSize={12} style={{ fill: "var(--fg-2)" }}>
                s ≪ 1: Quasidielektrikum
              </text>
              {f1 > F_DOMAIN[0] && f1 < F_DOMAIN[1] && (
                <text x={r2(sx(f1) - 5)} y={r2(Math.min(h - 28, y1 + 16))} fontSize={11} textAnchor="end" style={{ fill: "var(--fg-3)" }}>
                  s = 1 bei {fmtSI(f1, "Hz", 2)}
                </text>
              )}
            </g>
          );
        }}
      />
      <div className="flex flex-wrap items-center gap-2 text-sm text-fg-2">
        <span>Beispiele:</span>
        <Button
          active={sigma === ERDBODEN.sigma && epsR === ERDBODEN.epsR}
          onClick={() => {
            setSigma(ERDBODEN.sigma);
            setEpsR(ERDBODEN.epsR);
          }}
        >
          Trockener Erdboden
        </Button>
        <Button
          active={sigma === SIGMA.Cu && epsR === 1}
          onClick={() => {
            setSigma(SIGMA.Cu);
            setEpsR(1);
          }}
        >
          Kupfer
        </Button>
      </div>
      <Controls cols={3}>
        <Slider label={<M>{String.raw`\sigma`}</M>} value={sigma} onChange={setSigma} min={1e-6} max={1e8} log format={(v) => fmtSI(v, "S/m", 3)} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={epsR} onChange={setEpsR} min={1} max={80} step={0.5} format={(v) => fmt(v, 3)} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={F_DOMAIN[0]} max={F_DOMAIN[1]} log format={fmtHz} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`s`}</M>, value: fmt(sHere, 3) },
          { label: <M>{String.raw`\delta/\varepsilon_0 = \varepsilon_r(1-\j s)`}</M>, value: `${fmt(epsR, 3)} − j·${fmt(epsR * sHere, 3)}` },
          { label: "Einordnung", value: kind },
          { label: <M>{String.raw`f\ (s = 1)`}</M>, value: fmtSI(f1, "Hz", 3) },
        ]}
      />
    </div>
  );
}
