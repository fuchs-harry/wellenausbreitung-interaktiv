"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { PolarPlot, circleCurve, zenithCurve } from "./PolarPlot";
import {
  directivity,
  equivalentBeltHalfWidth,
  equivalentConeHalfAngle,
  equivalentSolidAngle,
  fCosN,
  fHD,
  gainCone,
  gainOverHD,
  gainPyramid,
  halfPowerBeamwidth,
  toDb,
} from "./physics";

const DEG = 180 / Math.PI;
type Pat = "hd" | "cos";

const PRESETS: { label: string; pat: Pat; n: number; e: number }[] = [
  { label: "Hertz’scher Dipol", pat: "hd", n: 3.5, e: 1 },
  { label: "Übung 17: cos^{7/2} ϑ, e = 0,9", pat: "cos", n: 3.5, e: 0.9 },
  { label: "BSP 25: cos^{16} ϑ", pat: "cos", n: 16, e: 1 },
  { label: "Übung 16: cos^{80} ϑ", pat: "cos", n: 80, e: 1 },
];

/** Äquivalenter Raumwinkel (11.24), Richtfaktor (11.25), Gewinn über ISO und HD (11.42)–(11.45). */
export function SolidAngle() {
  const [pat, setPat] = useState<Pat>("cos");
  const [n, setN] = useState(3.5);
  const [e, setE] = useState(1);

  const fT = useMemo(() => (pat === "hd" ? fHD : fCosN(n)), [pat, n]);
  const omega = useMemo(() => equivalentSolidAngle((t) => fT(t), 2400), [fT]); // Gl. (11.24)
  const D = directivity(omega); // Gl. (11.25)
  const gHD = gainOverHD(omega, e); // Gl. (11.42)
  const hpbw = useMemo(() => halfPowerBeamwidth(fT, pat === "hd" ? Math.PI / 2 : 0) * DEG, [fT, pat]);
  const cone = equivalentConeHalfAngle(omega);
  const belt = equivalentBeltHalfWidth(omega);
  const inEq = (t: number) => (pat === "cos" ? t <= cone : Math.abs(t - Math.PI / 2) <= belt);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <PolarPlot
          height={280}
          corner={["φ = 180°", "φ = 0°"]}
          ariaLabel="Leistungsrichtdiagramm |f|² mit äquivalentem Raumwinkel und mittlerer Strahlungsintensität"
          curves={[
            { points: circleCurve(1 / D), color: "var(--c-2)", width: 1.5, dash: "5 4" },
            { points: zenithCurve((t) => fT(t) ** 2, 720), color: "var(--c-1)", width: 2.5, fillOpacity: 0.1 },
          ]}
          under={(s) => {
            const wedge = (a0: number, a1: number) => {
              const pts = [`M${s.cx},${s.cy}`];
              for (let i = 0; i <= 40; i++) {
                const [x, y] = s.pt(a0 + ((a1 - a0) * i) / 40, 1);
                pts.push(`L${x},${y}`);
              }
              return pts.join("") + "Z";
            };
            const ws =
              pat === "cos"
                ? [wedge(-cone, cone)]
                : [wedge(Math.PI / 2 - belt, Math.PI / 2 + belt), wedge((3 * Math.PI) / 2 - belt, (3 * Math.PI) / 2 + belt)];
            return ws.map((d, i) => (
              <path key={i} d={d} style={{ fill: "var(--c-3)", fillOpacity: 0.16, stroke: "var(--c-3)", strokeDasharray: "4 3" }} />
            ));
          }}
        />
        <Plot
          height={280}
          ariaLabel="Integrand 2π |f|² sin ϑ über ϑ; die Fläche darunter ist der äquivalente Raumwinkel"
          x={{ domain: [0, 180], label: "ϑ in °", ticks: [0, 30, 60, 90, 120, 150, 180] }}
          y={{ domain: [0, 6.6], label: "2π |f|² sin ϑ" }}
          legendPosition="top-right"
          series={[
            { fn: (d) => 2 * Math.PI * fT(d / DEG) ** 2 * Math.sin(d / DEG), color: "var(--c-1)", fill: true, label: "Antenne", samples: 900 },
            {
              fn: (d) => (inEq(d / DEG) ? 2 * Math.PI * Math.sin(d / DEG) : 0),
              color: "var(--c-3)",
              dash: "5 4",
              fill: true,
              label: "konstant = Max.",
              samples: 900,
            },
          ]}
          hoverFormatX={(v) => `${fmt(v, 3)}°`}
        />
      </div>
      <Legend
        items={[
          { label: "|f(ϑ)|² (Leistung, 11.22)", color: "var(--c-1)" },
          { label: pat === "cos" ? "äquivalenter Kegel Ω_ä" : "äquivalenter Gürtel Ω_ä", color: "var(--c-3)", dash: true },
          { label: "mittlere Intensität = 1/D", color: "var(--c-2)", dash: true },
        ]}
      />
      <Controls cols={2}>
        <Segmented
          label="Richtcharakteristik"
          value={pat}
          onChange={setPat}
          options={[
            { value: "hd", label: "sin ϑ (HD)" },
            { value: "cos", label: "cosⁿϑ, nur ϑ ≤ 90°" },
          ]}
        />
        {pat === "cos" ? (
          <Slider label="Exponent n" value={n} onChange={setN} min={0.5} max={200} log format={(v) => fmt(v, 3)} />
        ) : (
          <div />
        )}
        <Slider label="Wirkungsgrad e (Verluste)" value={e} onChange={setE} min={0.3} max={1} step={0.01} format={(v) => fmtFixed(v, 2)} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            active={p.pat === pat && (p.pat === "hd" || p.n === n) && p.e === e}
            onClick={() => {
              setPat(p.pat);
              setN(p.n);
              setE(p.e);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\Omega_{\ddot a}`}</M>, value: `${fmt(omega, 4)} sr` },
          { label: <M>{String.raw`D = 4\pi/\Omega_{\ddot a}`}</M>, value: `${fmt(D, 4)} ≙ ${fmtFixed(toDb(D), 2)} dBi` },
          { label: <M>{String.raw`G_{ISO} = e\,D`}</M>, value: `${fmt(e * D, 4)} ≙ ${fmtFixed(toDb(e * D), 2)} dBi` },
          { label: <M>{String.raw`G_{HD} = e\,\tfrac{8\pi/3}{\Omega_{\ddot a}}`}</M>, value: `${fmt(gHD, 4)} ≙ ${fmtFixed(toDb(gHD), 2)} dB` },
          { label: "Halbwertsbreite Δα", value: `${fmtFixed(hpbw, 2)}°` },
          {
            label: "Schätzung Übung 16 (Pyramide | Kegel)",
            value: pat === "cos" ? `${fmt(gainPyramid(hpbw), 4)} | ${fmt(gainCone(hpbw), 4)}` : "– (Keule zu breit)",
          },
        ]}
      />
    </div>
  );
}
