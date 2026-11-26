"use client";

import { useId, useState } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { C0 } from "@/lib/constants";
import { fG, listModes, XBAND } from "./physics";
import { modeName } from "./draw";

const r2 = (v: number) => Math.round(v * 100) / 100;
const U_MAX = 2;
const V_MAX = 1.5;

/** Cut-off curves of the Modenkarte (S. 119): λ = λ_G,mn, Gl. (6.7), in the plane (a/λ, b/λ). */
function cutoffSeries(): { s: Series; m: number; n: number }[] {
  const out: { s: Series; m: number; n: number }[] = [];
  const style = { color: "var(--fg-2)", width: 1.3, noHover: true };
  for (const m of [1, 2, 3]) out.push({ m, n: 0, s: { ...style, points: [[m / 2, 0], [m / 2, V_MAX]] } });
  for (const n of [1, 2]) out.push({ m: 0, n, s: { ...style, points: [[0, n / 2], [U_MAX, n / 2]] } });
  for (const [m, n] of [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2]]) {
    const pts: [number, number][] = [];
    for (let i = 1; i <= 160; i++) {
      // (m λ/2a)² + (n λ/2b)² = 1  →  v = n / (2√(1 − (m/2u)²))
      const u = m / 2 + ((U_MAX - m / 2) * (i / 160) ** 2);
      const q = 1 - (m / (2 * u)) ** 2;
      if (q <= 0) continue;
      const v = n / (2 * Math.sqrt(q));
      if (v <= V_MAX * 1.05) pts.push([u, v]);
    }
    out.push({ m, n, s: { ...style, dash: "5 3", points: pts } });
  }
  return out;
}
const CURVES = cutoffSeries();

export function ModeChart() {
  const [f, setF] = useState(10e9);
  const [a, setA] = useState(XBAND.a);
  const [b, setB] = useState(XBAND.b);
  const hatch = useId().replace(/:/g, "");

  const lam = C0 / f;
  const u = a / lam;
  const v = b / lam;
  const modes = listModes(a, b, 1, 6, 6);
  const prop = modes.filter((md) => md.fG < f);
  const names = prop.flatMap((md) => [md.te ? modeName("TE", md.m, md.n) : null, md.tm ? modeName("TM", md.m, md.n) : null]).filter(Boolean) as string[];
  const f10 = fG(1, 0, a, b);
  const fNext = modes.find((md) => !(md.m === 1 && md.n === 0))?.fG ?? NaN;
  const inside = u <= U_MAX && v <= V_MAX;

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={340}
        x={{ domain: [0, U_MAX], label: "a / λ" }}
        y={{ domain: [0, V_MAX], label: "b / λ" }}
        series={CURVES.map((c) => c.s)}
        legend={false}
        hover={false}
        markers={inside ? [{ x: u, y: v, color: "var(--accent)", label: "Arbeitspunkt" }] : []}
        ariaLabel="Modenkarte: Grenzkurven der Moden in der Ebene a/λ, b/λ mit Arbeitspunkt des Hohlleiters"
        under={({ sx, sy }) => (
          <g>
            <defs>
              <pattern id={hatch} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1={0} y1={0} x2={0} y2={7} style={{ stroke: "var(--fg-3)", strokeWidth: 1 }} />
              </pattern>
            </defs>
            <rect x={sx(0)} y={sy(0.5)} width={r2(sx(0.5) - sx(0))} height={r2(sy(0) - sy(0.5))} fill={`url(#${hatch})`} opacity={0.5} />
            <rect
              x={sx(0.5)}
              y={sy(0.5)}
              width={r2(sx(1) - sx(0.5))}
              height={r2(sy(0) - sy(0.5))}
              style={{ fill: "var(--accent)", fillOpacity: 0.13 }}
            />
            <line
              x1={sx(0)}
              y1={sy(0)}
              x2={r2(sx(U_MAX))}
              y2={r2(sy((U_MAX * b) / a))}
              style={{ stroke: "var(--accent)", strokeWidth: 1.5, strokeDasharray: "6 4" }}
            />
          </g>
        )}
      >
        {({ sx, sy }) => (
          <g fontSize={11} style={{ fill: "var(--fg-2)" }} pointerEvents="none">
            <text x={r2(sx(0.25))} y={r2(sy(0.27))} textAnchor="middle" fontSize={11.5} style={{ fill: "var(--fg)" }}>
              keine Welle
            </text>
            <text x={r2(sx(0.75))} y={r2(sy(0.12))} textAnchor="middle" fontSize={11.5} style={{ fill: "var(--fg)" }}>
              nur TE₁₀
            </text>
            {CURVES.map(({ m, n }) => {
              const key = `${m}${n}`;
              if (n === 0) return <text key={key} x={r2(sx(m / 2) + 3)} y={r2(sy(0.36))}>{key}</text>;
              if (m === 0) return <text key={key} x={r2(sx(0.02))} y={r2(sy(n / 2) - 4)}>{key}</text>;
              const yl = 1.42;
              const ul = m / (2 * Math.sqrt(1 - (n / (2 * yl)) ** 2));
              return <text key={key} x={r2(sx(ul) + 3)} y={r2(sy(yl))}>{key}</text>;
            })}
          </g>
        )}
      </Plot>
      <Controls cols={3}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e9} max={30e9} step={0.05e9} format={(x) => fmtSI(x, "Hz")} />
        <Slider label="Breite a" value={a} onChange={setA} min={5e-3} max={50e-3} step={0.1e-3} format={(x) => fmtSI(x, "m")} />
        <Slider label="Höhe b" value={b} onChange={setB} min={2e-3} max={50e-3} step={0.1e-3} format={(x) => fmtSI(x, "m")} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => { setA(XBAND.a); setB(XBAND.b); setF(10e9); }}>X-Band (S. 127)</Button>
        <Button onClick={() => { setA(30e-3); setB(18e-3); setF(10e9); }}>Fragenkatalog 31: a = 3 cm, b = 1,8 cm</Button>
        <Button onClick={() => { setA(20e-3); setB(20e-3); setF(10e9); }}>quadratisch a = b</Button>
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda = c_0/f`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`(a/\lambda,\ b/\lambda)`}</M>, value: `(${fmt(u, 3)}; ${fmt(v, 3)})` },
          { label: <M>{String.raw`f_{\mathrm G,10}`}</M>, value: fmtSI(f10, "Hz") },
          { label: "nur TE₁₀ für", value: isFinite(fNext) ? `${fmtSI(f10, "Hz")} … ${fmtSI(fNext, "Hz")}` : "–" },
        ]}
      />
      <div className="rounded-lg bg-surface-2 px-3 py-2 text-sm text-fg-2">
        <span className="text-fg">Ausbreitungsfähig ({names.length}):</span>{" "}
        {names.length === 0 ? "keine Mode – unterhalb aller Grenzfrequenzen" : names.slice(0, 14).join(", ") + (names.length > 14 ? ", …" : "")}
        {!inside && <span className="ml-1 text-fg-3">(Arbeitspunkt außerhalb des Bildausschnitts)</span>}
      </div>
    </div>
  );
}
