"use client";

import { Plot } from "@/components/viz/Plot";
import { fmt, fmtFixed } from "@/lib/format";
import { NOMO_Q, NOMO_WH, NOMO_Z0, SynthStep } from "./physics";

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Lage der q-Skala über der Z-Achse wie in Abb. 9.3: q = 1 bei 180 Ω … q = 0,5 bei 280 Ω */
export const zPosOfQ = (q: number) => 180 + (1 - q) * 200;

const Z_CURVE: [number, number][] = NOMO_WH.map((wh, i) => [NOMO_Z0[i], wh] as [number, number]).sort((a, b) => a[0] - b[0]);
const Q_CURVE: [number, number][] = NOMO_WH.map((wh, i) => [zPosOfQ(NOMO_Q[i]), wh] as [number, number]).sort((a, b) => a[0] - b[0]);
const Q_TICKS = [1, 0.9, 0.8, 0.7, 0.6, 0.5];
const ITER_COLORS = ["var(--c-1)", "var(--c-2)", "var(--c-3)", "var(--c-4)", "var(--c-5)", "var(--c-6)"];

/**
 * Nachbildung des Nomogramms Abb. 9.3 (abgelesene Kurven) mit den Ablese-Wegen
 * der iterativen graphischen Methode (S. 169), wie die roten Linien auf S. 170.
 * `stage`: Anzahl der bereits ausgeführten Teilschritte (je Durchlauf 4: Z_L,0, w/h, q, ε_eff).
 */
export function Nomogram({ steps, stage }: { steps: SynthStep[]; stage: number }) {
  return (
    <Plot
      height={380}
      margin={{ top: 40, right: 16 }}
      hover={false}
      legend={false}
      x={{ domain: [0, 280], label: "ZL,0 der luftgefüllten Leitung in Ω", ticks: [0, 50, 100, 150, 200, 250] }}
      y={{ domain: [0.1, 10], log: true, label: "w/h", ticks: [0.1, 0.2, 0.3, 0.5, 1, 2, 3, 5, 10], tickFormat: (v) => fmt(v, 2) }}
      series={[
        { points: Z_CURVE, color: "var(--fg)", width: 2 },
        { points: Q_CURVE, color: "var(--fg)", width: 2, dash: "7 4" },
      ]}
      ariaLabel="Nomogramm Abb. 9.3: w/h über dem Wellenwiderstand der luftgefüllten Leitung und über dem Füllfaktor q, mit den Ablesewegen der Iteration"
    >
      {({ sx, sy, w }) => {
        const yTop = 0;
        const narrow = w < 420;
        const kLast = Math.min(steps.length - 1, Math.floor((stage - 1) / 4));
        const yBot = sy(0.1);
        return (
          <g>
            {/* q axis on top */}
            <line x1={r2(sx(zPosOfQ(1)))} x2={r2(sx(zPosOfQ(0.5)))} y1={-4} y2={-4} style={{ stroke: "var(--axis)" }} />
            {Q_TICKS.map((q) => (
              <g key={q}>
                <line x1={r2(sx(zPosOfQ(q)))} x2={r2(sx(zPosOfQ(q)))} y1={-8} y2={-1} style={{ stroke: "var(--axis)" }} />
                {(!narrow || Math.round(q * 10) % 2 === 0) && (
                  <text x={r2(sx(zPosOfQ(q)))} y={-12} textAnchor="middle" fontSize={11} style={{ fill: "var(--fg-2)" }}>
                    {fmtFixed(q, 1)}
                  </text>
                )}
              </g>
            ))}
            <text x={r2(sx(zPosOfQ(1)) - 22)} y={-12} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              Füllfaktor q
            </text>
            {/* curve labels */}
            <text x={r2(sx(118))} y={r2(sy(1.25))} fontSize={13} fontWeight={600} style={{ fill: "var(--fg)" }}>
              Z
              <tspan dy={3} fontSize={9}>
                L,0
              </tspan>
            </text>
            <text x={r2(sx(zPosOfQ(0.74)) + 8)} y={r2(sy(3.4))} fontSize={13} fontWeight={600} style={{ fill: "var(--fg)" }}>
              q
            </text>
            {/* iteration paths */}
            {steps.map((st, k) => {
              const done = stage - 4 * k; // sub-steps completed in this pass (1 … 4)
              if (done < 1) return null;
              const c = ITER_COLORS[k % ITER_COLORS.length];
              const x0 = r2(sx(st.z0));
              const y0 = r2(sy(st.wh));
              const xq = r2(sx(zPosOfQ(st.q)));
              const dash = k % 2 === 1 ? "7 4" : undefined;
              const ln = { stroke: c, strokeWidth: 2.2, strokeDasharray: dash, fill: "none" };
              return (
                <g key={k}>
                  <path d={`M${x0},${r2(yBot)}L${x0},${y0}`} style={ln} />
                  <text x={x0 + 4} y={r2(yBot - 6 - 14 * k)} fontSize={12} fontWeight={700} style={{ fill: c }}>
                    {k + 1}
                  </text>
                  {done >= 2 && <path d={`M${x0},${y0}L0,${y0}`} style={ln} />}
                  {done >= 2 && k === kLast && (
                    <text x={4} y={y0 - 5} fontSize={11.5} style={{ fill: c, paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 3 }}>
                      w/h = {fmtFixed(st.wh, 2)}
                    </text>
                  )}
                  {done >= 3 && <path d={`M${x0},${y0}L${xq},${y0}L${xq},${yTop}`} style={ln} />}
                  {done >= 3 && k === kLast && (
                    <text
                      x={xq - 6}
                      y={16}
                      textAnchor="end"
                      fontSize={11.5}
                      style={{ fill: c, paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 3 }}
                    >
                      q = {fmtFixed(st.q, 3)}
                    </text>
                  )}
                  <circle cx={x0} cy={y0} r={4} style={{ fill: c, stroke: "var(--surface)", strokeWidth: 1.5 }} />
                  {done >= 3 && <circle cx={xq} cy={y0} r={4} style={{ fill: c, stroke: "var(--surface)", strokeWidth: 1.5 }} />}
                </g>
              );
            })}
          </g>
        );
      }}
    </Plot>
  );
}
