"use client";

import { useRef } from "react";
import { useSize } from "@/components/viz/hooks";
import { fmt } from "@/lib/format";
import type { Step } from "./physics";
import { px2 } from "./util";

const PAD = 14;
const PAD_R = 44;
const Y_DB = 92;
const Y_RATIO = 128;
const H = 160;

/**
 * Zwei ausgerichtete Skalen: Pegel in dB (linear) und Leistungsverhältnis (logarithmisch).
 * Weil L = 10 log10(P/P_ref) (Folie 11), liegen gleiche Werte exakt übereinander.
 * Die Kopfrechen-Schritte (±3 dB, ±10 dB) werden als Sprünge über der dB-Skala gezeichnet.
 */
export function DbRuler({ lo, hi, steps, target }: { lo: number; hi: number; steps: Step[]; target: number | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: H });
  const w = Math.max(200, width);
  const X = (db: number) => px2(PAD + ((db - lo) / (hi - lo)) * (w - PAD - PAD_R));
  const pxPerDb = (w - PAD - PAD_R) / (hi - lo);

  const cums = [0];
  for (const s of steps) cums.push(cums[cums.length - 1] + s);
  const level = cums[cums.length - 1];

  const dbTicks: number[] = [];
  for (let d = Math.ceil(lo); d <= Math.floor(hi); d++) dbTicks.push(d);
  const labelEvery = pxPerDb > 22 ? 1 : pxPerDb > 9 ? 5 : 10;

  const ratioTicks: { db: number; v: number; major: boolean; label: boolean }[] = [];
  for (let e = Math.floor(lo / 10) - 1; e <= Math.ceil(hi / 10); e++) {
    for (let m = 1; m <= 9; m++) {
      const v = m * 10 ** e;
      const db = 10 * Math.log10(v); // Folie 11
      if (db < lo - 1e-9 || db > hi + 1e-9) continue;
      ratioTicks.push({ db, v, major: m === 1, label: m === 1 || ((m === 2 || m === 5) && pxPerDb > 9) });
    }
  }

  return (
    <div ref={ref} className="w-full" style={{ height: H }}>
      <svg width={w} height={H} role="img" aria-label="dB-Skala und darunter die Skala des Leistungsverhältnisses; Sprünge zeigen die Kopfrechen-Schritte." className="block overflow-visible">
        {/* target */}
        {target !== null && (
          <g>
            <line x1={X(target)} x2={X(target)} y1={10} y2={Y_RATIO + 6} style={{ stroke: "var(--fg-3)", strokeDasharray: "4 4" }} />
            <text x={X(target)} y={9} textAnchor="middle" fontSize={11} style={{ fill: "var(--fg-2)" }}>
              Ziel
            </text>
          </g>
        )}
        {/* hops */}
        {steps.map((s, i) => {
          const a = X(cums[i]);
          const b = X(cums[i + 1]);
          const hgt = 16 + 9 * (i % 4);
          const color = Math.abs(s) === 3 ? "var(--c-8)" : "var(--c-1)";
          const yb = Y_DB - 3;
          return (
            <g key={i}>
              <path d={`M${a},${yb} Q${(a + b) / 2},${yb - 2 * hgt} ${b},${yb}`} style={{ fill: "none", stroke: color, strokeWidth: 1.8 }} />
              <circle cx={b} cy={yb} r={2.6} style={{ fill: color }} />
              <text x={(a + b) / 2} y={yb - hgt - 3} textAnchor="middle" fontSize={10} style={{ fill: color }}>
                {s > 0 ? `+${s}` : `−${-s}`}
              </text>
            </g>
          );
        })}
        {/* dB axis */}
        <line x1={PAD} x2={w - PAD_R} y1={Y_DB} y2={Y_DB} style={{ stroke: "var(--axis)" }} />
        {dbTicks.map((d) => (
          <g key={`d${d}`}>
            <line x1={X(d)} x2={X(d)} y1={Y_DB} y2={Y_DB + (d % 10 === 0 ? 7 : d % 5 === 0 ? 5 : 3)} style={{ stroke: "var(--axis)" }} />
            {d % labelEvery === 0 && (
              <text x={X(d)} y={Y_DB + 17} textAnchor="middle" fontSize={10.5} style={{ fill: "var(--fg-2)" }}>
                {d < 0 ? `−${-d}` : d}
              </text>
            )}
          </g>
        ))}
        <text x={w - PAD_R + 6} y={Y_DB + 4} fontSize={11} style={{ fill: "var(--fg-3)" }}>
          dB
        </text>
        {/* ratio axis */}
        <line x1={PAD} x2={w - PAD_R} y1={Y_RATIO} y2={Y_RATIO} style={{ stroke: "var(--axis)" }} />
        {ratioTicks.map((t) => (
          <g key={`r${t.v}`}>
            <line x1={X(t.db)} x2={X(t.db)} y1={Y_RATIO} y2={Y_RATIO + (t.major ? 7 : 3)} style={{ stroke: "var(--axis)" }} />
            {t.label && (
              <text x={X(t.db)} y={Y_RATIO + 18} textAnchor="middle" fontSize={10.5} style={{ fill: t.major ? "var(--fg-2)" : "var(--fg-3)" }}>
                {fmt(t.v, 3)}
              </text>
            )}
          </g>
        ))}
        <text x={w - PAD_R + 6} y={Y_RATIO + 4} fontSize={11} style={{ fill: "var(--fg-3)" }}>
          P/P<tspan fontSize={8} dy={2}>ref</tspan>
        </text>
        {/* current level */}
        <line x1={X(level)} x2={X(level)} y1={Y_DB - 6} y2={Y_RATIO + 4} style={{ stroke: "var(--fg)", strokeWidth: 1.5 }} />
        <circle cx={X(level)} cy={Y_DB} r={4.5} style={{ fill: "var(--fg)" }} />
        <circle cx={X(level)} cy={Y_RATIO} r={4.5} style={{ fill: "var(--fg)" }} />
      </svg>
    </div>
  );
}
