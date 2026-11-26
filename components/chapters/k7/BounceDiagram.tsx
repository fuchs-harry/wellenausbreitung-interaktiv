"use client";

import { Plot } from "@/components/viz/Plot";
import { Wave } from "./physics";

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Reflexionsdiagramm (Weg-Zeit-Diagramm) zu Abschnitt 7.4: jede Teilwelle läuft in der Zeit τ
 * einmal über die Leitung; an z = l wird sie mit ρ_A (7.24), an z = 0 mit ρ_G (7.27) multipliziert.
 * Zeitachse nach unten.
 */
export function BounceDiagram({
  waves,
  t,
  T,
  label,
}: {
  waves: Wave[];
  /** aktuelle Zeit in τ */
  t: number;
  /** dargestellter Zeitbereich 0 … T (in τ) */
  T: number;
  /** Beschriftung einer Teilwelle (Amplitude als Text) */
  label: (w: Wave) => string;
}) {
  const shown = waves.filter((w) => w.t0 < T && Math.abs(w.amp) > 1e-9);
  const ticks = Array.from({ length: Math.floor(T) + 1 }, (_, i) => i);
  return (
    <Plot
      height={300}
      hover={false}
      x={{ domain: [0, 1], label: "z / l", ticks: [0, 0.5, 1], tickFormat: (v) => (v === 0 ? "0" : v === 1 ? "l" : "l/2") }}
      y={{ domain: [T, 0], label: "t / τ", ticks }}
      margin={{ left: 52, right: 14 }}
      ariaLabel="Reflexionsdiagramm: hin- und rücklaufende Teilwellen als schräge Linien zwischen z = 0 und z = l, Zeit nach unten"
    >
      {({ sx, sy }) => (
        <g>
          {shown.map((w) => {
            const z0 = w.dir === 1 ? 0 : 1;
            const tEnd = Math.min(w.t0 + 1, T);
            const z1 = w.dir === 1 ? tEnd - w.t0 : 1 - (tEnd - w.t0);
            const active = t >= w.t0 && t <= w.t0 + 1;
            const mz = (z0 + z1) / 2;
            const mt = (w.t0 + tEnd) / 2;
            return (
              <g key={w.n}>
                <line
                  x1={r2(sx(z0))}
                  y1={r2(sy(w.t0))}
                  x2={r2(sx(z1))}
                  y2={r2(sy(tEnd))}
                  style={{ stroke: w.dir === 1 ? "var(--c-2)" : "var(--c-3)", strokeWidth: active ? 3 : 1.8 }}
                />
                {tEnd - w.t0 > 0.6 && (
                  <text
                    x={r2(sx(mz))}
                    y={r2(sy(mt) - 7)}
                    textAnchor="middle"
                    fontSize={11}
                    style={{ fill: "var(--fg)", stroke: "var(--surface)", strokeWidth: 3, paintOrder: "stroke" }}
                  >
                    {label(w)}
                  </text>
                )}
              </g>
            );
          })}
          {t <= T && (
            <g>
              <line x1={0} x2={r2(sx(1))} y1={r2(sy(t))} y2={r2(sy(t))} style={{ stroke: "var(--fg-2)", strokeDasharray: "4 3" }} />
              {shown
                .filter((w) => t >= w.t0 && t <= w.t0 + 1)
                .map((w) => {
                  const z = w.dir === 1 ? t - w.t0 : 1 - (t - w.t0);
                  return (
                    <circle
                      key={`f${w.n}`}
                      cx={r2(sx(z))}
                      cy={r2(sy(t))}
                      r={4.5}
                      style={{ fill: w.dir === 1 ? "var(--c-2)" : "var(--c-3)", stroke: "var(--surface)", strokeWidth: 1.5 }}
                    />
                  );
                })}
            </g>
          )}
        </g>
      )}
    </Plot>
  );
}
