"use client";

import { ReactNode, useRef, useState } from "react";
import { useSize } from "@/components/viz/hooks";
import { Button, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { clamp } from "@/lib/math";
import { fmt, fmtFixed } from "@/lib/format";
import { px2 } from "./util";
import { belFromRatio, DB_PER_NEPER, dbFromRatio, neperFromRatio, ratioFromDb } from "./physics";

const L_MIN = -30; // dB  (P/P_ref = 0,001)
const L_MAX = 30; // dB  (P/P_ref = 1000)
const PAD_L = 16;
const PAD_R = 16;
const ROW_H = 50;
const TOP = 26;
const H = TOP + 4 * ROW_H;

type Row = { key: string; name: ReactNode; unit: string; ticks: { at: number; label?: string; major?: boolean }[]; value: (x: number) => string; color: string };

function rows(): Row[] {
  const ratio: Row["ticks"] = [];
  for (let e = -3; e <= 3; e++) {
    for (let m = 1; m <= 9; m++) {
      const v = m * 10 ** e;
      if (v > 1000.0001) break;
      ratio.push({ at: dbFromRatio(v), label: m === 1 ? fmt(v, 3) : undefined, major: m === 1 });
    }
  }
  const db: Row["ticks"] = [];
  for (let d = L_MIN; d <= L_MAX; d += 1) db.push({ at: d, label: d % 10 === 0 ? sgn(d) : undefined, major: d % 10 === 0 });
  const bel: Row["ticks"] = [];
  for (let b = -3; b <= 3; b += 0.5) bel.push({ at: 10 * b, label: Number.isInteger(b) ? sgn(b) : undefined, major: Number.isInteger(b) });
  const np: Row["ticks"] = [];
  for (let n = -6.5; n <= 6.5; n += 0.5) np.push({ at: n * DB_PER_NEPER, label: Number.isInteger(n) ? sgn(n) : undefined, major: Number.isInteger(n) });
  return [
    { key: "v", name: <>Verhältnis P/P<tspan fontSize={8} dy={2}>ref</tspan><tspan dy={-2}></tspan></>, unit: "", ticks: ratio, value: (x) => fmt(x, 4), color: "var(--c-s)" },
    { key: "db", name: <>Dezibel: 10 log₁₀(P/P<tspan fontSize={8} dy={2}>ref</tspan><tspan dy={-2}>)</tspan></>, unit: "dB", ticks: db, value: (x) => fmtFixed(dbFromRatio(x), 2), color: "var(--c-1)" },
    { key: "b", name: <>Bel: log₁₀(P/P<tspan fontSize={8} dy={2}>ref</tspan><tspan dy={-2}>)</tspan></>, unit: "B", ticks: bel, value: (x) => fmtFixed(belFromRatio(x), 3), color: "var(--c-7)" },
    { key: "np", name: <>Neper: ln(P/P<tspan fontSize={8} dy={2}>ref</tspan><tspan dy={-2}>)</tspan></>, unit: "Np", ticks: np, value: (x) => fmtFixed(neperFromRatio(x), 3), color: "var(--c-2)" },
  ];
}
const ROWS = rows();

const PRESETS: { label: string; x: number }[] = [
  { label: "½", x: 0.5 },
  { label: "1", x: 1 },
  { label: "2", x: 2 },
  { label: "e", x: Math.E },
  { label: "10", x: 10 },
  { label: "100", x: 100 },
];

/** Pegel-Rechenschieber: Verhältnis ↔ dB ↔ B ↔ Np (Folien 11 und 20). */
export function LevelConverter() {
  const wrap = useRef<HTMLDivElement>(null);
  const { width } = useSize(wrap, { width: 640, height: H });
  const w = Math.max(240, width);
  const [x, setX] = useState(2);
  const dragging = useRef(false);

  const X = (L: number) => px2(PAD_L + ((L - L_MIN) / (L_MAX - L_MIN)) * (w - PAD_L - PAD_R));
  const fromPx = (px: number) => L_MIN + ((px - PAD_L) / (w - PAD_L - PAD_R)) * (L_MAX - L_MIN);
  const L = dbFromRatio(x); // Folie 11
  const cx = X(L);

  const setFromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setX(ratioFromDb(clamp(fromPx(e.clientX - r.left), L_MIN, L_MAX)));
  };

  const np = neperFromRatio(x); // Folie 20

  return (
    <div className="flex flex-col gap-4">
      <div ref={wrap} className="w-full" style={{ height: H }}>
        <svg
          width={w}
          height={H}
          role="img"
          aria-label="Vier ausgerichtete Skalen: Leistungsverhältnis (logarithmisch), Pegel in Dezibel, Bel und Neper. Ein verschiebbarer Läufer zeigt denselben Wert auf allen Skalen."
          className="block cursor-ew-resize select-none overflow-visible"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragging.current = true;
            setFromEvent(e);
          }}
          onPointerMove={(e) => dragging.current && setFromEvent(e)}
          onPointerUp={() => (dragging.current = false)}
        >
          {ROWS.map((row, k) => {
            const y = TOP + k * ROW_H + 14;
            return (
              <g key={row.key}>
                <text x={PAD_L} y={y - 10} fontSize={11.5} style={{ fill: "var(--fg-2)" }}>
                  {row.name}
                </text>
                <line x1={X(L_MIN)} x2={X(L_MAX)} y1={y} y2={y} style={{ stroke: "var(--axis)" }} />
                {row.ticks.map((t, i) =>
                  t.at < L_MIN - 1e-9 || t.at > L_MAX + 1e-9 ? null : (
                    <g key={i}>
                      <line x1={X(t.at)} x2={X(t.at)} y1={y} y2={y + (t.major ? 7 : 3.5)} style={{ stroke: "var(--axis)" }} />
                      {t.label && (
                        <text x={X(t.at)} y={y + 18} textAnchor="middle" fontSize={10.5} style={{ fill: "var(--fg-2)" }}>
                          {t.label}
                        </text>
                      )}
                    </g>
                  ),
                )}
                {/* value bubble */}
                <g transform={`translate(${clamp(cx, 40, w - 40)},${y - 12})`}>
                  <rect x={-34} y={-11} width={68} height={16} rx={4} style={{ fill: "var(--surface)", stroke: row.color, strokeWidth: 1 }} />
                  <text x={0} y={1} textAnchor="middle" fontSize={11} className="font-mono" style={{ fill: "var(--fg)" }}>
                    {row.value(x)} {row.unit}
                  </text>
                </g>
              </g>
            );
          })}
          <line x1={cx} x2={cx} y1={TOP - 6} y2={H - 14} style={{ stroke: "var(--fg)", strokeWidth: 1.5 }} />
          <path d={`M${cx - 6},${TOP - 14} L${cx + 6},${TOP - 14} L${cx},${TOP - 6} Z`} style={{ fill: "var(--fg)" }} />
        </svg>
      </div>
      <Slider label={<>Leistungsverhältnis <M>{String.raw`P/P_\mathrm{ref}`}</M> (oder Läufer ziehen)</>} value={x} onChange={setX} min={0.001} max={1000} log format={(v) => fmt(v, 4)} />
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-sm text-fg-2">Voreinstellungen:</span>
        {PRESETS.map((p) => (
          <Button key={p.label} active={Math.abs(x - p.x) < 1e-9 * p.x} onClick={() => setX(p.x)}>
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`10\log_{10}(P/P_\mathrm{ref})`}</M>, value: `${fmtFixed(L, 3)} dB`, color: "var(--c-1)" },
          { label: <M>{String.raw`\ln(P/P_\mathrm{ref})`}</M>, value: `${fmtFixed(np, 4)} Np`, color: "var(--c-2)" },
          {
            label: "Quotient dB-Pegel / Np-Pegel",
            value: Math.abs(np) < 1e-9 ? "– (beide 0)" : fmtFixed(L / np, 4),
          },
          { label: <M>{String.raw`10/\ln 10`}</M>, value: fmtFixed(DB_PER_NEPER, 4) },
        ]}
      />
    </div>
  );
}

function sgn(v: number) {
  return v < 0 ? `−${-v}` : `${v}`;
}
