"use client";

import { useState } from "react";
import { Button, Controls, Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { ETA0 } from "@/lib/constants";
import { PolarPlot, circleCurve, rd, zenithCurve } from "./PolarPlot";
import { G_ISO_HALFWAVE, G_ISO_HD, directionalGain, eirp, fCosN, fHD, fieldFromDensity, fromDb, powerDensity, toDb } from "./physics";

const DEG = 180 / Math.PI;
type Ant = "hd" | "dir";

/** BSP 26: P_L so, dass |E| = 0,01 V/m in r = 1000 m bei ϑ = 45° (Gl. 11.46, 11.48, 11.82 mit G_ISO = 3/2) */
const P_BSP26 = (0.01 ** 2 * 4 * Math.PI * 1000 ** 2) / (2 * ETA0 * G_ISO_HD * Math.sin(Math.PI / 4) ** 2);

const PRESETS: { label: string; ant: Ant; p: number; g: number; r?: number; th?: number }[] = [
  { label: "ASTRA (BSP 34): 47 W, EIRP = 50 dBW", ant: "dir", p: 47, g: 50 - toDb(47) },
  { label: "BSP 26: Hertz’scher Dipol, 0,01 V/m in 1 km bei 45°", ant: "hd", p: P_BSP26, g: toDb(G_ISO_HD), r: 1000, th: 45 },
  { label: "Richtfunk: 17 dBm, 19,5 dBi, 1,5 km", ant: "dir", p: 10 ** (17 / 10) / 1000, g: 19.5, r: 1500, th: 0 },
];

/** Realität (DUT mit P_L) und Modell (Isotropstrahler mit EIRP), Gl. (11.53), (11.54), Folie S. 215. */
export function EirpModel() {
  const [ant, setAnt] = useState<Ant>("dir");
  const [gDb, setGDb] = useState(15);
  const [p, setP] = useState(10);
  const [r, setR] = useState(1000);
  const [thDeg, setThDeg] = useState(0);

  const G = ant === "hd" ? G_ISO_HD : fromDb(gDb);
  // Modellkeule mit gleichem Richtfaktor: cosⁿϑ, Gl. (11.24) ausgewertet wie in Übung 17: Ω_ä = 2π/(2n+1) → D = 2(2n+1)
  const n = Math.max(0, (G / 2 - 1) / 2);
  const fT = ant === "hd" ? fHD : fCosN(n);
  const th = thDeg / DEG;
  const P_eirp = eirp(p, G); // Gl. (11.54)
  const Gth = directionalGain(G, fT(th)); // Gl. (11.82), Referenz ISO
  const T = powerDensity(Gth, p, r); // Gl. (11.46)
  const E = fieldFromDensity(T); // Gl. (11.48)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <PolarPlot
          height={290}
          corner={["φ = 180°", "φ = 0°"]}
          rTicks={[0.25, 0.5, 0.75, 1]}
          ariaLabel="Feldstärke im Fernfeld: Antenne mit Leistung P_L und Isotropstrahler mit EIRP berühren sich in Hauptstrahlrichtung"
          onPointerAngle={(a) => setThDeg(Math.round((a <= Math.PI ? a : 2 * Math.PI - a) * DEG))}
          curves={[
            { points: circleCurve(1 / Math.sqrt(G)), color: "var(--c-3)", width: 1.5, dash: "2 3" },
            { points: circleCurve(1), color: "var(--c-2)", width: 1.8, dash: "6 4" },
            { points: zenithCurve((t) => fT(t), 720), color: "var(--c-1)", width: 2.5, fillOpacity: 0.12 },
          ]}
        >
          {(s) => {
            const [x, y] = s.pt(th, fT(th));
            return (
              <g>
                <line x1={rd(s.cx)} y1={rd(s.cy)} x2={x} y2={y} style={{ stroke: "var(--fg)", strokeWidth: 1.5 }} />
                <circle cx={x} cy={y} r={4.5} style={{ fill: "var(--fg)" }} />
              </g>
            );
          }}
        </PolarPlot>
        <div className="flex flex-col gap-2 text-sm">
          <div className="text-xs font-medium uppercase tracking-wide text-fg-3">dB-Buchhaltung</div>
          <table className="w-full font-mono text-[13px] tabular-nums">
            <tbody className="[&_td]:py-0.5">
              <Row label="P_L" a={fmtSI(p, "W")} b={`${fmtFixed(toDb(p), 1)} dBW`} />
              <Row label="+ G_ISO" a={fmt(G, 4)} b={`${fmtFixed(toDb(G), 2)} dBi`} />
              <Row label="= EIRP" a={fmtSI(P_eirp, "W")} b={`${fmtFixed(toDb(P_eirp), 1)} dBW`} strong />
              <Row label="G_HD" a={fmt(G / G_ISO_HD, 4)} b={`${fmtFixed(toDb(G / G_ISO_HD), 2)} dB`} />
              <Row label="G über λ/2" a={fmt(G / G_ISO_HALFWAVE, 4)} b={`${fmtFixed(toDb(G / G_ISO_HALFWAVE), 2)} dB`} />
            </tbody>
          </table>
          <div className="text-xs text-fg-3">
            EIRP in dBW = P_L in dBW + G in dBi. Gegenüber dem Hertz’schen Dipol ist jeder Gewinn um 1,76 dB kleiner, gegenüber
            dem λ/2-Dipol um 2,15 dB.
          </div>
        </div>
      </div>
      <Legend
        items={[
          { label: "Antenne (DUT) mit P_L", color: "var(--c-1)" },
          { label: "Modell: Isotropstrahler mit EIRP", color: "var(--c-2)", dash: true },
          { label: "Isotropstrahler mit P_L", color: "var(--c-3)", dash: true },
        ]}
      />
      <Controls cols={2}>
        <Segmented
          label="Antenne"
          value={ant}
          onChange={setAnt}
          options={[
            { value: "hd", label: "Hertz’scher Dipol" },
            { value: "dir", label: "Richtantenne cosⁿϑ" },
          ]}
        />
        {ant === "dir" ? (
          <Slider label={<>Gewinn <M>{String.raw`G_{ISO}`}</M></>} value={gDb} onChange={setGDb} min={3.1} max={45} step={0.1} format={(v) => `${fmtFixed(v, 1)} dBi`} />
        ) : (
          <div />
        )}
        <Slider label={<>Eingangsleistung <M>{String.raw`P_L`}</M></>} value={p} onChange={setP} min={1e-3} max={1e6} log format={(v) => fmtSI(v, "W")} />
        <Slider label="Abstand r" value={r} onChange={setR} min={1} max={1e5} log format={(v) => fmtSI(v, "m")} />
        <Slider label={<>Richtung <M>{String.raw`\vartheta`}</M> (oder ins Diagramm klicken)</>} value={thDeg} onChange={setThDeg} min={0} max={180} step={1} format={(v) => `${fmt(v, 3)}°`} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((q) => (
          <Button
            key={q.label}
            onClick={() => {
              setAnt(q.ant);
              setP(q.p);
              if (q.ant === "dir") setGDb(q.g);
              if (q.r) setR(q.r);
              setThDeg(q.th ?? (q.ant === "hd" ? 90 : 0));
            }}
          >
            {q.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`G(\vartheta) = G_{ISO}|f|^2`}</M>, value: `${fmt(Gth, 4)} ≙ ${Gth > 0 ? fmtFixed(toDb(Gth), 2) : "−∞"} dBi` },
          { label: <M>{String.raw`T_e = \frac{G P_L}{4\pi r^2}`}</M>, value: fmtSI(T, "W/m²") },
          { label: <M>{String.raw`|E| = \sqrt{2\eta T_e}`}</M>, value: fmtSI(E, "V/m") },
          { label: "Leistung P_L", value: fmtSI(p, "W") },
        ]}
      />
    </div>
  );
}

function Row({ label, a, b, strong }: { label: string; a: string; b: string; strong?: boolean }) {
  return (
    <tr className={strong ? "border-t border-border font-semibold text-fg" : "text-fg-2"}>
      <td className="pr-3">{label}</td>
      <td className="pr-3 text-right">{a}</td>
      <td className="text-right">{b}</td>
    </tr>
  );
}
