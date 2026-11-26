"use client";

import { useRef } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Controls, Legend, Slider, Toggle } from "@/components/controls/Controls";
import { MiniReadout } from "./MiniReadout";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { C0 } from "@/lib/constants";
import { countTE, countTM, etaTE, etaTM, omegaFromV, solveTE, solveTM, vParam } from "./physics";
import { F_MAX, F_MIN, halo, modeColor, piLabel, r2, teName, useK8 } from "./state";

const H = 370;
const MARGIN = { top: 14, right: 16, bottom: 46, left: 50 };
const BAND = 22; // px: Leiste „Abstrahlung / Monomodenbereich / mehr als ein Modus“ (S. 163)
const LEVELS = [4, 6, 8, 11, 15, 20, 28, 40, 56, 80];
const PI = Math.PI;

/** Abb. 2: Schnitt der Kurvenschar (8.7) mit dem Kreis (8.8) in der ξ-η-Ebene (S. 163 oben) */
export function GraphicalSolution() {
  const st = useK8();
  const { g, w, showTM } = st;
  const wrapRef = useRef<HTMLDivElement>(null);
  const { width } = useSize(wrapRef, { width: 520, height: H });
  const pw = Math.max(60, width - MARGIN.left - MARGIN.right);
  const ph = H - MARGIN.top - MARGIN.bottom;

  const V = vParam(w, g); // Gl. (8.8)
  // gleicher Maßstab auf beiden Achsen, damit der Kreis rund bleibt; Zoom in Stufen
  const yNeed = LEVELS.find((L) => L >= V * 1.12) ?? V * 1.15;
  let s = (yNeed + 1.1) / (ph - BAND);
  let xMax = s * pw;
  if (xMax < yNeed * 1.05) {
    xMax = yNeed * 1.05;
    s = xMax / pw;
  }
  const yMin = -1.1 - BAND * s;
  const yMax = yMin + s * ph;

  const series: Series[] = [];
  const nBranches = Math.min(40, Math.ceil(xMax / PI));
  for (let m = 1; m <= nBranches; m++) {
    // TE-Ast m von −ξ cot ξ = η auf ((m−1)π, mπ), Gl. (8.7)
    const pos: [number, number][] = [];
    const neg: [number, number][] = [];
    const a = (m - 1) * PI + 1e-4;
    const b = m * PI - 1e-4;
    for (let i = 0; i <= 260; i++) {
      const xi = a + ((b - a) * i) / 260;
      const eta = etaTE(xi);
      if (eta < 0) {
        if (eta > yMin - 1) neg.push([xi, eta]);
      } else {
        pos.push([xi, eta]);
        if (eta > yMax + 1) break;
      }
    }
    series.push({ points: neg, color: "var(--fg-3)", dash: "2 4", width: 1.5, noHover: true });
    series.push({ points: pos, color: modeColor(m) });
    if (showTM) {
      // TM-Ast m von η = (ε2/ε1) ξ tan ξ auf ((m−1)π, (m−1)π + π/2), Übung 9
      const tm: [number, number][] = [];
      for (let i = 0; i <= 200; i++) {
        const xi = (m - 1) * PI + ((PI / 2 - 1e-4) * i) / 200;
        const eta = etaTM(xi, g);
        tm.push([xi, eta]);
        if (eta > yMax + 1) break;
      }
      series.push({ points: tm, color: modeColor(m), dash: "7 4" });
    }
  }
  const circle: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const phi = PI / 2 - (PI / 2) * (i / 120);
    circle.push([V * Math.cos(phi), V * Math.sin(phi)]);
  }
  series.push({ points: circle, color: "var(--fg)", width: 2.2 });

  const nTE = countTE(V);
  const teSol = Array.from({ length: Math.min(nTE, 12) }, (_, i) => solveTE(i + 1, V)!);
  const nTM = countTM(V);
  const tmSol = showTM ? Array.from({ length: Math.min(nTM, 12) }, (_, i) => solveTM(i + 1, V, g)!) : [];

  // ξ-Achse in Vielfachen von π/2
  let step = PI / 2;
  while (step / s < 40) step *= 2;
  const xticks: number[] = [];
  for (let t = 0; t <= xMax + 1e-9; t += step) xticks.push(t);

  const bands = [
    { a: 0, b: PI / 2, long: "Abstrahlung", short: "Abstr." },
    { a: PI / 2, b: (3 * PI) / 2, long: "Monomodenbereich", short: "1 Modus" },
    { a: (3 * PI) / 2, b: xMax, long: "mehr als ein Modus", short: "> 1 Modus" },
  ];

  const lambda0 = C0 / st.f;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
      <div className="flex flex-col gap-2">
        <div ref={wrapRef} className="w-full">
          <Plot
            height={H}
            margin={MARGIN}
            x={{ domain: [0, xMax], label: "ξ = k_x1·d (rad)", ticks: xticks, tickFormat: piLabel }}
            y={{ domain: [yMin, yMax], label: "η = k_x2·d (rad)" }}
            series={series}
            legend={false}
            hover={false}
            vlines={Array.from({ length: Math.floor(xMax / PI) }, (_, i) => ({ at: (i + 1) * PI, color: "var(--fg-3)" }))}
            markers={teSol.map((p, i) => ({ x: p.xi, y: p.eta, color: modeColor(i + 1), r: 5.5, label: `m = ${i + 1}` }))}
            onPointerData={(x, y, type) => {
              if (type === "up") return;
              const Vn = Math.hypot(Math.max(0, x), Math.max(0, y));
              st.setFGHz(omegaFromV(Vn, g) / (2 * PI) / 1e9);
            }}
            ariaLabel="Graphische Lösung der Dispersionsgleichung: Kurvenschar −ξ cot ξ = η und Kreis mit Radius V; die Schnittpunkte sind die geführten Moden"
          >
            {(sc) => {
              const ang = (62 * PI) / 180;
              return (
                <g>
                  {tmSol.map((p, i) => (
                    <circle
                      key={`tm${i}`}
                      cx={r2(sc.sx(p.xi))}
                      cy={r2(sc.sy(p.eta))}
                      r={5.5}
                      style={{ fill: "var(--surface)", stroke: modeColor(i + 1), strokeWidth: 2.5 }}
                    />
                  ))}
                  <line
                    x1={r2(sc.sx(0))}
                    y1={r2(sc.sy(0))}
                    x2={r2(sc.sx(V * Math.cos(ang)))}
                    y2={r2(sc.sy(V * Math.sin(ang)))}
                    style={{ stroke: "var(--fg-2)", strokeWidth: 1.2 }}
                  />
                  <text
                    x={r2(sc.sx(0.5 * V * Math.cos(ang)) - 14)}
                    y={r2(sc.sy(0.5 * V * Math.sin(ang)))}
                    fontSize={13}
                    style={{ fill: "var(--fg)", ...halo }}
                  >
                    V
                  </text>
                  {bands.map((bd) => {
                    const x0 = sc.sx(bd.a);
                    const x1 = sc.sx(Math.min(bd.b, xMax));
                    if (x1 - x0 < 6) return null;
                    const active = V > bd.a && V <= bd.b;
                    const label = x1 - x0 > bd.long.length * 6.3 + 8 ? bd.long : x1 - x0 > bd.short.length * 6.3 + 6 ? bd.short : "";
                    return (
                      <g key={bd.long}>
                        <rect
                          x={r2(x0 + 1)}
                          y={r2(sc.h - BAND + 3)}
                          width={r2(x1 - x0 - 2)}
                          height={BAND - 5}
                          rx={3}
                          style={{
                            fill: active ? "var(--accent-soft)" : "var(--surface-2)",
                            stroke: active ? "var(--accent)" : "var(--border)",
                          }}
                        />
                        <text
                          x={r2((x0 + x1) / 2)}
                          y={r2(sc.h - 7)}
                          textAnchor="middle"
                          fontSize={11}
                          style={{ fill: active ? "var(--fg)" : "var(--fg-3)" }}
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            }}
          </Plot>
        </div>
        <Legend
          items={[
            { label: "TE: −ξ cot ξ = η (8.7)", color: "var(--c-1)" },
            ...(showTM ? [{ label: "TM: η = (ε₂/ε₁) ξ tan ξ (Übung 9)", color: "var(--c-1)", dash: true }] : []),
            { label: "Kreis ξ² + η² = V² (8.8)", color: "var(--fg)" },
            { label: "η < 0: kein abklingendes Feld", color: "var(--fg-3)", dash: true },
          ]}
        />
      </div>

      <div className="flex flex-col gap-4">
        <Controls cols={1}>
          <Slider label="Frequenz f" value={st.fGHz} onChange={st.setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
          <Slider label="Dicke d" value={st.dmm} onChange={st.setDmm} min={2} max={20} step={0.1} format={(v) => `${fmt(v, 3)} mm`} />
          <Slider label={<M>{String.raw`\varepsilon_{r1}`}</M>} value={st.er1} onChange={st.setEr1} min={1.2} max={10} step={0.01} format={(v) => fmt(v, 3)} />
          <Slider
            label={<M>{String.raw`\varepsilon_{r2}`}</M>}
            value={st.er2}
            onChange={st.setEr2}
            min={1}
            max={Math.max(1.01, st.er1 - 0.05)}
            step={0.01}
            format={(v) => fmt(v, 3)}
          />
        </Controls>
        <Toggle checked={showTM} onChange={st.setShowTM} label="TM-Wellen (Übung 9) einblenden" />
        <MiniReadout
          items={[
            { label: <M>V</M>, value: `${fmt(V, 3)} rad` },
            { label: <M>{String.raw`\lambda_0`}</M>, value: `${fmt(lambda0 * 1e3, 3)} mm` },
            { label: "TE-Moden", value: String(nTE) },
            ...(showTM ? [{ label: "TM-Moden", value: String(nTM) }] : []),
            ...teSol.slice(0, 4).map((p, i) => ({
              label: teName(i + 1),
              color: modeColor(i + 1),
              value: `ξ ${fmt(p.xi, 3)} · η ${fmt(p.eta, 3)}`,
            })),
          ]}
        />
      </div>
    </div>
  );
}
