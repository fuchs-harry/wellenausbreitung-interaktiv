"use client";

import { useState } from "react";
import { Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import type { Vec3 } from "@/components/viz/Scene3D";
import { PolarPlot, circleCurve, rd, zenithCurve } from "./PolarPlot";
import { Pattern3D, depthLine, sph } from "./Pattern3D";
import { fHD } from "./physics";

type Mode = "f" | "p" | "db";
const DB_RANGE = 30;

/** Darstellung des normierten Diagramms: Feldstärke f, Leistung |f|² (11.22) oder dB */
export const mapMode = (mode: Mode, f: number) =>
  mode === "f" ? f : mode === "p" ? f * f : Math.max(0, (20 * Math.log10(Math.max(f, 1e-9)) + DB_RANGE) / DB_RANGE);

/** Hertz’scher Dipol: E-Ebene, H-Ebene und räumliches Richtdiagramm, Gl. (11.11)–(11.14). */
export function DipolePattern() {
  const [mode, setMode] = useState<Mode>("f");
  const [a, setA] = useState(60 / (180 / Math.PI)); // Sondenrichtung im Diagramm-Winkelmaß
  const theta = a <= Math.PI ? a : 2 * Math.PI - a;
  const phiProbe = a <= Math.PI ? 0 : Math.PI;
  const f = fHD(theta); // Gl. (11.14)
  const rr = (x: number) => mapMode(mode, x);
  const half = rr(1 / Math.SQRT2); // |f|² = 1/2

  const rTicks = mode === "db" ? [1 / 3, 2 / 3, 1] : [0.25, 0.5, 0.75, 1];
  const rTickFormat = mode === "db" ? (v: number) => `${fmt(Math.round(v * DB_RANGE - DB_RANGE), 3)} dB` : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-3 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <div className="mb-1 text-center text-sm font-medium" style={{ color: "var(--c-e)" }}>E-Ebene (x/z, φ = 0° | 180°)</div>
          <PolarPlot
            height={260}
            rTicks={rTicks}
            rTickFormat={rTickFormat}
            corner={["φ = 180°", "φ = 0°"]}
            ariaLabel="E-Ebene des Hertz’schen Dipols: zwei Kreise, Nullstellen in Richtung der Dipolachse"
            onPointerAngle={setA}
            curves={[
              { points: circleCurve(half), color: "var(--fg-3)", width: 1, dash: "3 3" },
              { points: zenithCurve((t) => rr(fHD(t))), color: "var(--c-e)", width: 2.5, fillOpacity: 0.08 },
            ]}
          >
            {(s) => {
              const [x, y] = s.pt(a, rr(f));
              const h1 = s.pt(Math.PI / 4, half);
              const h2 = s.pt((3 * Math.PI) / 4, half);
              return (
                <g>
                  <line x1={rd(s.cx)} y1={rd(s.cy - 18)} x2={rd(s.cx)} y2={rd(s.cy + 18)} style={{ stroke: "var(--c-8)", strokeWidth: 4 }} />
                  <line x1={rd(s.cx)} y1={rd(s.cy)} x2={x} y2={y} style={{ stroke: "var(--fg)", strokeWidth: 1.5 }} />
                  <circle cx={x} cy={y} r={4.5} style={{ fill: "var(--fg)" }} />
                  {[h1, h2].map(([hx, hy], i) => (
                    <circle key={i} cx={hx} cy={hy} r={3.5} style={{ fill: "var(--surface)", stroke: "var(--c-4)", strokeWidth: 2 }} />
                  ))}
                </g>
              );
            }}
          </PolarPlot>
        </div>
        <div>
          <div className="mb-1 text-center text-sm font-medium" style={{ color: "var(--c-h)" }}>H-Ebene (x/y, ϑ = 90°)</div>
          <PolarPlot
            height={260}
            mode="azimuth"
            rTicks={rTicks}
            rTickFormat={rTickFormat}
            ariaLabel="H-Ebene des Hertz’schen Dipols: ein Kreis, Rundstrahlung"
            curves={[{ points: circleCurve(rr(1)), color: "var(--c-h)", width: 2.5, fillOpacity: 0.08 }]}
          >
            {(s) => <circle cx={rd(s.cx)} cy={rd(s.cy)} r={5} style={{ fill: "var(--c-8)" }} />}
          </PolarPlot>
        </div>
        <div className="sm:col-span-2 md:col-span-1">
          <div className="mb-1 text-center text-sm font-medium text-fg-2">räumlich (r ≫ Rayleighdistanz)</div>
          <Pattern3D
            height={260}
            ariaLabel="Räumliches Richtdiagramm des Hertz’schen Dipols: Torus um die z-Achse mit Sonde, E_ϑ und H_φ"
            radius={(th) => rr(fHD(th))}
            extra={(g) => {
              const N = 90;
              const eCut: Vec3[] = [];
              for (let i = 0; i <= 2 * N; i++) {
                const t = (Math.PI * i) / N;
                eCut.push(t <= Math.PI ? sph(rr(fHD(t)), t, 0) : sph(rr(fHD(2 * Math.PI - t)), 2 * Math.PI - t, Math.PI));
              }
              const hCut: Vec3[] = Array.from({ length: 2 * N + 1 }, (_, i) => sph(rr(1), Math.PI / 2, (Math.PI * i) / N));
              depthLine(g, eCut, g.colors.e);
              depthLine(g, hCut, g.colors.h);
              g.line([0, 0, -0.18], [0, 0, 0.18], { color: g.colors.series[7], width: 5 });
              // Sonde in Richtung (ϑ, φ) mit E_ϑ und H_φ (Folie S. 198)
              const p = sph(1.12, theta, phiProbe);
              g.line([0, 0, 0], p, { color: g.colors.fg, width: 1.2, dash: [3, 3] });
              const eT: Vec3 = [Math.cos(theta) * Math.cos(phiProbe), Math.cos(theta) * Math.sin(phiProbe), -Math.sin(theta)];
              const hP: Vec3 = [-Math.sin(phiProbe), Math.cos(phiProbe), 0];
              const L = 0.5 * f;
              if (L > 0.02) {
                g.arrow(p, [p[0] + L * eT[0], p[1] + L * eT[1], p[2] + L * eT[2]], { color: g.colors.e, width: 2.5 });
                g.arrow(p, [p[0] + L * hP[0], p[1] + L * hP[1], p[2] + L * hP[2]], { color: g.colors.h, width: 2.5 });
                g.text([p[0] + 1.25 * L * eT[0], p[1] + 1.25 * L * eT[1], p[2] + 1.25 * L * eT[2] - 0.05], "E_ϑ", { color: g.colors.e, size: 12 });
                g.text([p[0] + 1.3 * L * hP[0], p[1] + 1.3 * L * hP[1], p[2] + 1.3 * L * hP[2]], "H_φ", { color: g.colors.h, size: 12 });
              }
              g.ctx.beginPath();
              const P = g.project(p);
              g.ctx.fillStyle = g.colors.fg;
              g.ctx.arc(P[0], P[1], 3.5, 0, 2 * Math.PI);
              g.ctx.fill();
            }}
          />
        </div>
      </div>
      <Legend
        items={[
          { label: "E-Ebene", color: "var(--c-e)" },
          { label: "H-Ebene", color: "var(--c-h)" },
          { label: "Halbwertspunkte |f|² = ½", color: "var(--c-4)" },
          { label: "Pegel −3 dB", color: "var(--fg-3)", dash: true },
        ]}
      />
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-3 sm:grid-cols-2">
        <Segmented
          label="Darstellung"
          value={mode}
          onChange={setMode}
          options={[
            { value: "f", label: "Feldstärke f" },
            { value: "p", label: "Leistung |f|²" },
            { value: "db", label: "dB" },
          ]}
        />
        <Slider
          label={<>Sondenrichtung <M>{String.raw`\vartheta`}</M> (oder in die E-Ebene klicken)</>}
          value={theta * (180 / Math.PI)}
          onChange={(v) => setA(v / (180 / Math.PI))}
          min={0}
          max={180}
          step={1}
          format={(v) => `${fmt(v, 3)}°`}
        />
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`f(\vartheta) = \sin\vartheta`}</M>, value: fmtFixed(f, 3) },
          { label: <M>{String.raw`|f|^2`}</M>, value: fmtFixed(f * f, 3) },
          { label: "in dB", value: f > 1e-6 ? `${fmtFixed(20 * Math.log10(f), 1)} dB` : "−∞ dB" },
          { label: "Halbwertsbreite", value: "90° (ϑ = 45° … 135°)" },
        ]}
      />
    </div>
  );
}
