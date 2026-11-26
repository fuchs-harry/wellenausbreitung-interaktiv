"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { C0 } from "@/lib/constants";
import { fRes, listCavityModes } from "./physics";
import { modeName } from "./draw";

const r2 = (v: number) => Math.round(v * 100) / 100;
const A20 = (C0 * Math.SQRT2) / (2 * 20e9); // a = c für f101 = 20 GHz aus Gl. (6.13)

export function CavitySpectrum() {
  const [a, setA] = useState(0.04);
  const [b, setB] = useState(0.02);
  const [c, setC] = useState(0.04);
  const [er, setEr] = useState(1);

  const fLow = Math.min(fRes(1, 0, 1, a, b, c, er), fRes(0, 1, 1, a, b, c, er), fRes(1, 1, 0, a, b, c, er));
  const fMax = 2.3 * fLow;
  const modes = listCavityModes(a, b, c, er, fMax).slice(0, 16);
  type Md = (typeof modes)[number];
  const label = (md: Md) => (md.te && md.tm ? `TE/TM${modeName("", md.m, md.n, md.p)}` : modeName(md.te ? "TE" : "TM", md.m, md.n, md.p));
  const color = (md: Md) => (md.te && md.tm ? "var(--fg)" : md.te ? "var(--c-1)" : "var(--c-2)");
  // Entartete Resonanzen (gleiches f) zu einer Linie zusammenfassen, Beschriftungen übereinander
  const groups: { f: number; items: Md[] }[] = [];
  for (const md of modes) {
    const g = groups.find((q) => Math.abs(q.f - md.f) < 1e-6 * md.f);
    if (g) g.items.push(md);
    else groups.push({ f: md.f, items: [md] });
  }
  const gColor = (g: (typeof groups)[number]) => {
    const te = g.items.some((md) => md.te);
    const tm = g.items.some((md) => md.tm);
    return te && tm ? "var(--fg)" : te ? "var(--c-1)" : "var(--c-2)";
  };
  // Beschriftungen kollisionsfrei stapeln (Pixelkoordinaten): jede Gruppe so tief wie möglich
  const layout = (sx: (v: number) => number, sy: (v: number) => number) => {
    const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
    const ceil = sy(1);
    return groups.map((g) => {
      const x = sx(g.f / 1e9);
      const half = (Math.max(...g.items.map((md) => label(md).length)) * 6 + 6) / 2;
      const hgt = 12 * g.items.length + 4;
      let top = sy(0.22);
      for (let k = 0; k < 60; k++) {
        const hit = placed.some((q) => x - half < q.x1 && x + half > q.x0 && top - hgt < q.y1 && top > q.y0);
        if (!hit || top - hgt - 6 < ceil) break;
        top -= 6;
      }
      placed.push({ x0: x - half, x1: x + half, y0: top - hgt, y1: top });
      return top;
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={260}
        x={{ domain: [0, fMax / 1e9], label: "f in GHz" }}
        y={{ domain: [0, 1], ticks: [] }}
        margin={{ left: 18 }}
        hover={false}
        ariaLabel="Resonanzfrequenzen des Quaderresonators als Linienspektrum"
        under={({ sx, sy }) => {
          const tops = layout(sx, sy);
          return (
            <g>
              {groups.map((g, gi) => (
                <line
                  key={g.f}
                  x1={r2(sx(g.f / 1e9))}
                  x2={r2(sx(g.f / 1e9))}
                  y1={r2(sy(0))}
                  y2={r2(tops[gi])}
                  style={{ stroke: gColor(g), strokeWidth: gi === 0 ? 3 : 1.8 }}
                />
              ))}
            </g>
          );
        }}
      >
        {({ sx, sy }) => {
          const tops = layout(sx, sy);
          return (
            <g fontSize={10.5} textAnchor="middle">
              {groups.map((g, gi) =>
                g.items.map((md, k) => (
                  <text
                    key={`t${md.m}${md.n}${md.p}`}
                    x={r2(sx(g.f / 1e9))}
                    y={r2(tops[gi] - 4 - 12 * (g.items.length - 1 - k))}
                    style={{ fill: color(md), stroke: "var(--surface)", strokeWidth: 3, paintOrder: "stroke" }}
                  >
                    {label(md)}
                  </text>
                )),
              )}
            </g>
          );
        }}
      </Plot>
      <Legend
        items={[
          { label: "TE_mnp (m oder n = 0 erlaubt, p ≠ 0)", color: "var(--c-1)" },
          { label: "TM_mnp (m, n ≠ 0, p = 0 erlaubt)", color: "var(--c-2)" },
          { label: "TE und TM entartet", color: "var(--fg)" },
        ]}
      />
      <Controls cols={2}>
        <Slider label="Breite a" value={a} onChange={setA} min={0.005} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label="Höhe b" value={b} onChange={setB} min={0.005} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label="Länge c" value={c} onChange={setC} min={0.005} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={5} step={0.05} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => { setA(0.04); setB(0.02); setC(0.04); setEr(1); }}>Prüfung: 4 × 2 × 4 cm</Button>
        <Button onClick={() => { setA(0.04); setB(0.02); setC(0.04); setEr(2.5); }}>… mit εr = 2,5</Button>
        <Button onClick={() => { setA(0.03); setB(0.01); setC(0.04); setEr(1); }}>Übung 12: 3 × 1 × 4 cm</Button>
        <Button onClick={() => { setA(A20); setB(A20 / 2); setC(A20); setEr(1); }}>a = 2b = c, f₁₀₁ = 20 GHz</Button>
      </div>
      <Readout
        items={modes.slice(0, 4).map((md, i) => ({
          label: i === 0 ? `${label(md)} (Grundmodus)` : label(md),
          value: `${fmtSI(md.f, "Hz", 4)}`,
          color: color(md),
        }))}
      />
      <p className="text-xs text-fg-3">
        Abmessungen: a = {fmt(a * 1e3, 3)} mm, b = {fmt(b * 1e3, 3)} mm, c = {fmt(c * 1e3, 3)} mm. Gezeigt sind die niedrigsten Resonanzen (höchstens 16) bis{" "}
        {fmtSI(fMax, "Hz")}.
      </p>
    </div>
  );
}
