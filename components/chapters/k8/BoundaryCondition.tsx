"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { clamp } from "@/lib/math";
import { a2FromE, a2FromH, guidedModes, k1, k2, kx1FromKz, kx2FromKz, lhs85 } from "./physics";
import { F_MAX, F_MIN, halo, modeColor, r2, teName, useK8 } from "./state";
import { SlabBackdrop } from "./SlabBackdrop";

const X_MIN = -0.15;
const X_MAX = 3;

type Sel = { kind: "free"; u: number } | { kind: "mode"; m: number };

/**
 * Abb. 1: k_z frei wählen. A2 wird aus der H-Bedingung (S. 161) bestimmt → H_z ist stetig;
 * E_y springt bei x = d, außer (8.5) ist erfüllt.
 */
export function BoundaryCondition() {
  const { g, w, fGHz, setFGHz } = useK8();
  const [sel, setSel] = useState<Sel>({ kind: "free", u: 0.55 });
  const K1 = k1(w, g);
  const K2 = k2(w, g);
  const modes = guidedModes("TE", w, g);
  const snapped = sel.kind === "mode" && sel.m <= modes.length ? sel.m : null;
  const u = snapped ? (modes[snapped - 1].kz - K2) / (K1 - K2) : sel.kind === "free" ? sel.u : 0.55;
  const kz = K2 + clamp(u, 0.002, 0.998) * (K1 - K2);

  const a = kx1FromKz(kz, w, g); // Gl. (8.3)
  const b = kx2FromKz(kz, w, g); // Gl. (8.4)
  const d = g.d;
  const a2H = a2FromH(a, d);
  const a2E = a2FromE(a, b, d);
  const res = lhs85(kz, w, g);
  const xi = a * d;
  // E_y normiert auf sein Maximum in Raum 1 (S. 160: E_y1 ∝ sin(k_x1 x)/k_x1)
  const eScale = xi >= Math.PI / 2 ? a : a / Math.sin(xi);

  const ePts: [number, number][] = [];
  const hPts: [number, number][] = [];
  for (let i = 0; i <= 100; i++) {
    const xd = i / 100;
    ePts.push([xd, (Math.sin(a * xd * d) / a) * eScale]);
    hPts.push([xd, Math.cos(a * xd * d)]);
  }
  ePts.push([1, NaN]);
  for (let i = 0; i <= 160; i++) {
    const xd = 1 + ((X_MAX - 1) * i) / 160;
    const ex = Math.exp(-b * (xd - 1) * d);
    ePts.push([xd, ((-a2H * ex) / b) * eScale]);
    hPts.push([xd, a2H * ex]);
  }
  const e1d = (Math.sin(xi) / a) * eScale;
  const e2d = (-a2H / b) * eScale;
  const jump = Math.abs(e2d - e1d) > 0.03;

  // linke Seite von (8.5) über k_z; Polstellen bei k_x1 d = (2m−1)π/2 werden aufgetrennt
  const rPts: [number, number][] = [];
  let lastBranch = NaN;
  for (let i = 1; i < 700; i++) {
    const kk = K2 + ((K1 - K2) * i) / 700;
    const branch = Math.floor((kx1FromKz(kk, w, g) * d) / Math.PI + 0.5);
    if (branch !== lastBranch && rPts.length) rPts.push([kk, NaN]);
    lastBranch = branch;
    rPts.push([kk, lhs85(kk, w, g)]);
  }

  const setFromKz = (v: number) => setSel({ kind: "free", u: (v - K2) / (K1 - K2) });

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={250}
        x={{ domain: [X_MIN, X_MAX], label: "x / d" }}
        y={{ domain: [-1.35, 1.35], label: "normierte Feldstärke" }}
        series={[
          { points: ePts, color: "var(--c-e)", label: "E_y / max (Raum 1)" },
          { points: hPts, color: "var(--c-h)", label: "H_z / A₁", dash: "6 4" },
        ]}
        legendPosition="below"
        hoverFormatX={(v) => `${fmt(v, 3)} d`}
        under={(s) => <SlabBackdrop s={s} xMin={X_MIN} />}
        ariaLabel="Querschnitt des Wellenleiters mit E_y und H_z über x/d; E_y springt bei x = d, wenn k_z kein Eigenwert ist"
      >
        {(s) =>
          jump ? (
            <g>
              <line
                x1={r2(s.sx(1))}
                x2={r2(s.sx(1))}
                y1={r2(s.sy(clamp(e1d, -1.35, 1.35)))}
                y2={r2(s.sy(clamp(e2d, -1.35, 1.35)))}
                style={{ stroke: "var(--c-8)", strokeWidth: 4, strokeOpacity: 0.75 }}
              />
              <text x={r2(s.sx(1) + 8)} y={r2(s.h - 10)} fontSize={12} style={{ fill: "var(--c-8)", ...halo }}>
                Sprung in E_y bei x = d
              </text>
            </g>
          ) : (
            <text x={r2(s.sx(1) + 8)} y={r2(s.h - 10)} fontSize={12} style={{ fill: "var(--c-3)", ...halo }}>
              E_y und H_z stetig – geführte Welle
            </text>
          )
        }
      </Plot>

      <Plot
        height={210}
        x={{ domain: [K2, K1], label: "k_z in rad/m" }}
        y={{ domain: [-4, 4], label: "linke Seite (8.5)" }}
        series={[{ points: rPts, color: "var(--fg-2)", label: "(k_x2/k_x1)·tan(k_x1 d) + 1" }]}
        legend={false}
        hlines={[{ at: 0, color: "var(--fg-3)" }]}
        vlines={[{ at: kz, color: "var(--accent)", dash: "0" }]}
        markers={[
          ...modes.slice(0, 8).map((md, i) => ({ x: md.kz, y: 0, color: modeColor(i + 1), r: 5, label: teName(i + 1) })),
          { x: kz, y: clamp(res, -3.9, 3.9), color: "var(--accent)", r: 4 },
        ]}
        hoverFormatX={(v) => `${fmt(v, 4)} rad/m`}
        onPointerData={(x, _y, type) => {
          if (type !== "up") setFromKz(clamp(x, K2, K1));
        }}
        ariaLabel="Linke Seite der Gleichung (8.5) über k_z zwischen ω√(ε2µ0) und ω√(ε1µ0); Nullstellen sind die geführten Moden"
      >
        {(s) => (
          <g fontSize={11} style={{ fill: "var(--fg-3)" }}>
            <text x={4} y={r2(s.h - 6)} style={halo}>
              ω√(ε₂µ₀)
            </text>
            <text x={r2(s.w - 4)} y={r2(s.h - 6)} textAnchor="end" style={halo}>
              ω√(ε₁µ₀)
            </text>
          </g>
        )}
      </Plot>

      <Controls>
        <Slider
          label={<M>{String.raw`k_z`}</M>}
          value={kz}
          onChange={setFromKz}
          min={K2}
          max={K1}
          format={(v) => `${fmt(v, 4)} rad/m`}
        />
        <Slider label="Frequenz f" value={fGHz} onChange={setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {modes.slice(0, 4).map((_, i) => (
          <Button key={i} active={snapped === i + 1} onClick={() => setSel({ kind: "mode", m: i + 1 })}>
            {teName(i + 1)} einrasten
          </Button>
        ))}
        {modes.length === 0 && <span className="text-sm text-fg-3">Keine geführte TE-Welle bei dieser Frequenz (V ≤ π/2).</span>}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`k_{x1}`}</M>, value: `${fmt(a, 4)} 1/m` },
          { label: <M>{String.raw`k_{x2}`}</M>, value: `${fmt(b, 4)} 1/m` },
          { label: <M>{String.raw`A_2/A_1\ (E\ \text{stetig})`}</M>, value: fmt(a2E, 3) },
          { label: <M>{String.raw`A_2/A_1\ (H\ \text{stetig})`}</M>, value: fmt(a2H, 3) },
          { label: "linke Seite (8.5)", value: fmt(res, 3) },
        ]}
      />
    </div>
  );
}
