"use client";

import { fmtFixed } from "@/lib/format";
import type { PegelInput, PegelResult } from "./physics";
import type { StepKey, Unit } from "./pegelData";

/* Maßstäbliche Pegelplan-Zeichnung im Stil von Abb. 12.2 (reines SVG, keine Physik). */

const W = 760;
const H = 430;
const CW = W / 10;
const TOP = 70;
const BOT = H - 42;

type Seg = [string, boolean]; // Text, tiefgestellt?
const HEAD: { l1: string; l2: string; sym: Seg[] }[] = [
  { l1: "Sende-", l2: "leistung", sym: [["P", false], ["s", true]] },
  { l1: "Sende-", l2: "verluste", sym: [["L", false], ["v,s", true]] },
  { l1: "Sende-", l2: "gewinn", sym: [["G", false], ["s", true]] },
  { l1: "Ausbrei-", l2: "tung", sym: [["L", false], ["ISO", true]] },
  { l1: "Empfangs-", l2: "gewinn", sym: [["G", false], ["e", true]] },
  { l1: "Empfangs-", l2: "verluste", sym: [["L", false], ["v,e", true]] },
  { l1: "", l2: "", sym: [["SNR", false]] },
  { l1: "Rausch-", l2: "zahl", sym: [["F", false]] },
  { l1: "Band-", l2: "breite", sym: [["B", false]] },
  { l1: "Rausch-", l2: "dichte", sym: [["k", false], ["B", true], ["T", false]] },
];

/** Beschriftung einer Pegeländerung: mittig am Pfeil, bei kurzen Pfeilen unter der unteren Linie */
const labY = (y1: number, y2: number) => (Math.abs(y2 - y1) < 20 ? Math.max(y1, y2) + 13 : (y1 + y2) / 2 + 4);

function Sym({ x, y, segs }: { x: number; y: number; segs: Seg[] }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={15} style={{ fill: "var(--fg)" }}>
      {segs.map(([t, sub], i) => {
        const prevSub = i > 0 && segs[i - 1][1];
        const dy = (sub ? 4 : 0) - (prevSub ? 4 : 0);
        return (
          <tspan key={i} dy={dy} fontSize={sub ? 10 : 15}>
            {t}
          </tspan>
        );
      })}
    </text>
  );
}

/** vertikaler Pfeil von y1 nach y2 (Spitze bei y2, optional auch bei y1) */
function VArrow({ x, y1, y2, both = false }: { x: number; y1: number; y2: number; both?: boolean }) {
  const len = Math.abs(y2 - y1);
  const dir = Math.sign(y2 - y1) || 1;
  const head = len >= 9 ? Math.min(6, len / 2.5) : 0;
  const tip = (y: number, s: number) => `M${x - 3.5},${y - s * head} L${x},${y} L${x + 3.5},${y - s * head}`;
  return (
    <g style={{ stroke: "var(--fg-2)", strokeWidth: 1.4, fill: "none" }}>
      <line x1={x} x2={x} y1={y1} y2={y2} />
      {head > 0 && <path d={tip(y2, dir)} />}
      {head > 0 && both && <path d={tip(y1, -dir)} />}
    </g>
  );
}

type Props = {
  r: PegelResult;
  inp: PegelInput;
  unit: Unit;
  show: (k: StepKey) => boolean;
};

export function LevelDiagram({ r, inp, unit, show }: Props) {
  const off = unit === "dBm" ? 30 : 0;
  const vals = [...r.chain, r.pn, r.kTB, r.kT];
  const vMax = Math.max(...vals) + 3;
  const vMin = Math.min(...vals) - 3;
  const sy = (v: number) => TOP + 18 + ((vMax - v) / (vMax - vMin)) * (BOT - TOP - 18);
  const cl = (i: number) => i * CW;

  const ax = [0, cl(1) + 12, cl(2) + 12, cl(3) + 12, cl(4) + 12, cl(5) + 12];
  const xSnr = cl(6) + 14;
  const xF = cl(7) + 12;
  const xB = cl(8) + 12;
  const keys: StepKey[] = ["Ps", "Lvs", "Gs", "Liso", "Ge", "Lve"];
  const lv = (v: number) => `${fmtFixed(v + off, 1)} ${unit}`;
  const c = r.chain;

  // Sichtbarkeit der Pegellinien: sichtbar, sobald ein angrenzender Schritt sichtbar ist
  const lineVis = (k: number) =>
    (k === 0 && show("Ps")) || (k >= 1 && show(keys[k])) || (k <= 4 && show(keys[k + 1])) || (k === 5 && show("SNR"));
  const lineSpan = (k: number): [number, number] =>
    k === 0 ? [6, ax[1] + 10] : k === 5 ? [ax[5] - 6, xSnr + 10] : [ax[k] - 6, ax[k + 1] + 10];

  const changeLabel = (k: number): string[] => {
    if (k === 1) return [`${fmtFixed(inp.lvs, 1)} dB`];
    if (k === 2) return [`${fmtFixed(inp.gs, 1)} dBi`];
    if (k === 3) return inp.la > 0 ? [`${fmtFixed(inp.liso, 1)} dB`, `+ ${fmtFixed(inp.la, 1)} dB (Lₐ)`] : [`${fmtFixed(inp.liso, 1)} dB`];
    if (k === 4) return [`${fmtFixed(inp.ge, 1)} dBi`];
    return [`${fmtFixed(inp.lve, 1)} dB`];
  };

  const lvlStyle = { fill: "var(--c-8)", fontWeight: 600 } as const;
  const chgStyle = { fill: "var(--c-1)" } as const;

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Pegelplan: Pegel in dB vom Sender über Verluste, Gewinne und Ausbreitungsdämpfung bis zum Empfänger, rechts die Rauschleistung aus kT, Bandbreite und Rauschzahl, dazwischen das SNR"
        style={{ width: "100%", minWidth: 620, display: "block" }}
        fontSize={11}
      >
        {/* Kopfzeile und Spalten */}
        {HEAD.map((h, i) => (
          <g key={i}>
            <text x={cl(i) + CW / 2} y={15} textAnchor="middle" style={{ fill: "var(--fg-2)" }}>
              {h.l1}
            </text>
            <text x={cl(i) + CW / 2} y={28} textAnchor="middle" style={{ fill: "var(--fg-2)" }}>
              {h.l2}
            </text>
            <Sym x={cl(i) + CW / 2} y={48} segs={h.sym} />
            {i > 0 && <line x1={cl(i)} x2={cl(i)} y1={4} y2={BOT + 8} style={{ stroke: "var(--grid)" }} />}
          </g>
        ))}
        <line x1={0} x2={W} y1={58} y2={58} style={{ stroke: "var(--axis)" }} />

        {/* linke Kette: Sender → Empfänger */}
        {c.map((v, k) =>
          lineVis(k) ? (
            <line key={`l${k}`} x1={lineSpan(k)[0]} x2={lineSpan(k)[1]} y1={sy(v)} y2={sy(v)} style={{ stroke: "var(--fg)", strokeWidth: 1.8 }} />
          ) : null,
        )}
        {[1, 2, 3, 4, 5].map((k) =>
          show(keys[k]) ? (
            <g key={`a${k}`}>
              <VArrow x={ax[k]} y1={sy(c[k - 1])} y2={sy(c[k])} />
              <text x={ax[k] + 6} y={labY(sy(c[k - 1]), sy(c[k]))} style={chgStyle}>
                {changeLabel(k).map((t, i) => (
                  <tspan key={i} x={ax[k] + 6} dy={i === 0 ? 0 : 14}>
                    {t}
                  </tspan>
                ))}
              </text>
            </g>
          ) : null,
        )}
        {lineVis(0) && (
          <text x={6} y={sy(c[0]) - 6} style={lvlStyle}>
            Pₛ = {lv(c[0])}
          </text>
        )}
        {lineVis(2) && (show("Gs") || show("Liso")) && (
          <text x={ax[3] + 14} y={sy(c[2]) + 4} style={lvlStyle}>
            EIRP = {lv(c[2])}
          </text>
        )}
        {lineVis(5) && (
          <text x={cl(6) + 2} y={sy(c[5]) - 6} style={lvlStyle}>
            Pₑ = {lv(c[5])}
          </text>
        )}

        {/* rechte Kette: kT → +B → +F = Pₙ */}
        {(show("kT") || show("B")) && (
          <>
            <line x1={xB - 6} x2={W - 4} y1={sy(r.kT)} y2={sy(r.kT)} style={{ stroke: "var(--fg)", strokeWidth: 1.8 }} />
            <text x={W - 4} y={sy(r.kT) - 6} textAnchor="end" style={lvlStyle}>
              {fmtFixed(r.kT + off, 1)} {unit}/Hz
            </text>
          </>
        )}
        {show("B") && (
          <>
            <VArrow x={xB} y1={sy(r.kT)} y2={sy(r.kTB)} />
            <text x={xB + 6} y={labY(sy(r.kT), sy(r.kTB))} style={chgStyle}>
              {fmtFixed(r.bDb, 1)} dBHz
            </text>
          </>
        )}
        {(show("B") || show("F")) && (
          <line x1={xF - 6} x2={xB + 10} y1={sy(r.kTB)} y2={sy(r.kTB)} style={{ stroke: "var(--fg)", strokeWidth: 1.8 }} />
        )}
        {show("F") && (
          <>
            <VArrow x={xF} y1={sy(r.kTB)} y2={sy(r.pn)} />
            <text x={xF + 6} y={labY(sy(r.kTB), sy(r.pn))} style={chgStyle}>
              {fmtFixed(inp.fDb, 1)} dB
            </text>
          </>
        )}
        {(show("F") || show("SNR")) && (
          <>
            <line x1={xSnr - 6} x2={xF + 10} y1={sy(r.pn)} y2={sy(r.pn)} style={{ stroke: "var(--fg)", strokeWidth: 1.8 }} />
            <text x={cl(7) + 2} y={sy(r.pn) - 6} style={lvlStyle}>
              Pₙ = {lv(r.pn)}
            </text>
          </>
        )}
        {show("SNR") && (
          <>
            <VArrow x={xSnr} y1={sy(r.pe)} y2={sy(r.pn)} both />
            <text x={xSnr + 6} y={labY(sy(r.pe), sy(r.pn))} style={chgStyle}>
              {fmtFixed(r.snr, 1)} dB
            </text>
          </>
        )}

        {/* Rechenrichtung wie in Abb. 12.2 */}
        <g style={{ stroke: "var(--axis)", strokeWidth: 1.4, fill: "none" }}>
          <line x1={6} x2={xSnr - 8} y1={H - 16} y2={H - 16} />
          <path d={`M${xSnr - 15},${H - 20} L${xSnr - 8},${H - 16} L${xSnr - 15},${H - 12}`} />
          <line x1={W - 6} x2={xSnr + 26} y1={H - 16} y2={H - 16} />
          <path d={`M${xSnr + 33},${H - 20} L${xSnr + 26},${H - 16} L${xSnr + 33},${H - 12}`} />
        </g>
      </svg>
    </div>
  );
}
