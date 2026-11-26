"use client";

import { useMemo, useRef, useState } from "react";
import { Scene3D, type Vec3 } from "@/components/viz/Scene3D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtExp } from "@/lib/format";
import { capHalfAngle, capturedFraction, fibonacciSphere, freeSpaceLossDb, sphereArea } from "./physics";
import { fmtDbVal, fmtDist, fmtNum } from "./util";

const N_POINTS = 1200;
const R_MIN = 0.5; // m
const R_MAX = 1e7; // m = 10 000 km
const EXTENT = 1.32;

/** direction of the 1 m² receiving area (unit vector, world coordinates, y = up) */
const D: Vec3 = (() => {
  const v: Vec3 = [0.8, 0.4, 0.45];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a: Vec3): Vec3 {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
}
const U = norm(cross(D, [0, 1, 0]));
const V = norm(cross(D, U));

/** point on the sphere (radius 1) at polar angle th from D, azimuth ph around D */
function onCap(th: number, ph: number): Vec3 {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return [
    c * D[0] + s * (Math.cos(ph) * U[0] + Math.sin(ph) * V[0]),
    c * D[1] + s * (Math.cos(ph) * U[1] + Math.sin(ph) * V[1]),
    c * D[2] + s * (Math.cos(ph) * U[2] + Math.sin(ph) * V[2]),
  ];
}

const PRESETS: { label: string; rM: number }[] = [
  { label: "1 m", rM: 1 },
  { label: "2 m", rM: 2 },
  { label: "4 m", rM: 4 },
  { label: "1 km", rM: 1e3 },
  { label: "100 km", rM: 1e5 },
  { label: "10 000 km", rM: 1e7 },
];

/**
 * Isotropstrahler (Folie 10): die Sendeleistung verteilt sich gleichmäßig auf die Kugelfläche 4πr²;
 * eine Fläche von 1 m² fängt den Anteil 1 m²/4πr² auf.
 */
export function IsotropicSphere() {
  const ref = useRef<HTMLDivElement>(null);
  const [rManual, setRManual] = useState(1);
  const [playing, setPlaying] = useState(false);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const dirs = useMemo(() => fibonacciSphere(N_POINTS), []);

  // Animation: r wächst logarithmisch von 0,5 m auf 8 m und schrumpft wieder (Periode 12 s)
  const u = (t % 12) / 6;
  const tri = u < 1 ? u : 2 - u;
  const rM = playing ? R_MIN * 16 ** tri : rManual;

  const frac = capturedFraction(rM); // Folie 10: 1 m²/4πr²
  const loss = freeSpaceLossDb(rM); // Folie 10: −10 log(1 m²/4πr²)
  const area = sphereArea(rM); // Folie 10: 4πr²
  const th = capHalfAngle(rM); // nur Zeichnen
  const cosTh = Math.cos(th);
  const inside = dirs.reduce((k, p) => (p[0] * D[0] + p[1] * D[1] + p[2] * D[2] >= cosTh ? k + 1 : k), 0);

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Scene3D
        height={340}
        up="y"
        extent={EXTENT}
        initialView={{ azimuth: -0.35, elevation: 0.3 }}
        ariaLabel={`Kugel mit Radius ${fmtDist(rM)} um einen Isotropstrahler; eine Fläche von 1 m² fängt den Anteil ${fmt(frac, 3)} der Leistung auf.`}
        draw={(g) => {
          const { ctx, colors } = g;
          const c0 = g.project([0, 0, 0]);
          const rPx = Math.min(g.w, g.h) / (2 * EXTENT); // same scale as Scene3D

          // silhouette of the sphere (orthographic → circle of radius 1)
          ctx.beginPath();
          ctx.arc(c0[0], c0[1], rPx, 0, 2 * Math.PI);
          ctx.globalAlpha = 0.06;
          ctx.fillStyle = colors.s;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = colors.fg3;
          ctx.stroke();

          // wire frame: parallels and meridians, back half faint
          const seg = (pts: Vec3[]) => {
            for (let i = 0; i < pts.length - 1; i++) {
              const front = g.project(pts[i])[2] > 0;
              g.line(pts[i], pts[i + 1], { color: colors.fg3, width: 1, alpha: front ? 0.45 : 0.14 });
            }
          };
          for (let lat = -60; lat <= 60; lat += 30) {
            const b = (lat * Math.PI) / 180;
            const pts: Vec3[] = [];
            for (let k = 0; k <= 48; k++) {
              const a = (k / 48) * 2 * Math.PI;
              pts.push([Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]);
            }
            seg(pts);
          }
          for (let lon = 0; lon < 180; lon += 30) {
            const a = (lon * Math.PI) / 180;
            const pts: Vec3[] = [];
            for (let k = 0; k <= 48; k++) {
              const b = (k / 48) * 2 * Math.PI;
              pts.push([Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]);
            }
            seg(pts);
          }

          // power shares: N equally spaced directions (isotrop), back ones faint
          for (const p of dirs) {
            const P = g.project(p);
            const isIn = p[0] * D[0] + p[1] * D[1] + p[2] * D[2] >= cosTh;
            if (isIn) continue;
            ctx.globalAlpha = P[2] > 0 ? 0.55 : 0.16;
            ctx.fillStyle = colors.s;
            ctx.beginPath();
            ctx.arc(P[0], P[1], 1.6, 0, 2 * Math.PI);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          // cone from the radiator to the receiving area (as in the slide sketch)
          const capColor = colors.series[3];
          for (let k = 0; k < 4; k++) {
            g.line([0, 0, 0], onCap(th, (k * Math.PI) / 2 + 0.4), { color: capColor, width: 1.2, dash: [4, 3], alpha: 0.9 });
          }
          const rimPts: Vec3[] = [];
          for (let k = 0; k <= 60; k++) rimPts.push(onCap(th, (k / 60) * 2 * Math.PI));
          const capPx = th * rPx;
          if (capPx > 2.5) {
            g.poly(rimPts, capColor, 0.38);
            g.polyline(rimPts, { color: capColor, width: 2 });
          } else {
            // too small to see at true scale: ring marker
            const P = g.project(D);
            ctx.beginPath();
            ctx.arc(P[0], P[1], 6, 0, 2 * Math.PI);
            ctx.lineWidth = 2;
            ctx.strokeStyle = capColor;
            ctx.stroke();
          }

          // power shares that hit the area
          for (const p of dirs) {
            if (p[0] * D[0] + p[1] * D[1] + p[2] * D[2] < cosTh) continue;
            const P = g.project(p);
            ctx.globalAlpha = 1;
            ctx.fillStyle = colors.s;
            ctx.strokeStyle = colors.fg;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(P[0], P[1], 3.2, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
          }

          // radiator + r
          g.line([0, 0, 0], [-1, 0, 0], { color: colors.fg2, width: 1.5 });
          g.text([-0.5, 0.07, 0], "r", { color: colors.fg, size: 14, bold: true });
          ctx.beginPath();
          ctx.arc(c0[0], c0[1], 4.5, 0, 2 * Math.PI);
          ctx.fillStyle = colors.fg;
          ctx.fill();
          g.text([0, -0.14, 0], "Isotropstrahler", { color: colors.fg2, size: 12 });
          const lab = g.project([D[0] * 1.12, D[1] * 1.12, D[2] * 1.12]);
          g.text([D[0] * 1.22, D[1] * 1.22 + 0.03, D[2] * 1.22], capPx > 2.5 ? "1 m²" : "1 m² (zu klein zum Zeichnen)", {
            color: colors.fg,
            size: 13,
            bold: true,
            align: lab[0] > c0[0] && lab[0] + 60 < g.w ? "left" : "right",
          });
          g.text([-0.62, 0.95, 0], "Fläche 4πr²", { color: colors.fg2, size: 13 });
        }}
      />

      <div className="flex flex-col gap-3">
        <Slider
          label={<>Abstand <M>{String.raw`r`}</M></>}
          value={rM}
          onChange={(v) => {
            setPlaying(false);
            setRManual(v);
          }}
          min={R_MIN}
          max={R_MAX}
          log
          format={(v) => fmtDist(v)}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              active={!playing && Math.abs(Math.log10(rManual / p.rM)) < 0.01}
              onClick={() => {
                setPlaying(false);
                setRManual(p.rM);
              }}
            >
              {p.label}
            </Button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-border sm:inline-block" />
          <PlayButton
            playing={playing}
            onToggle={() => {
              if (!playing) reset();
              setPlaying((p) => !p);
            }}
          />
        </div>
      </div>

      <Readout
        items={[
          { label: <>Kugelfläche <M>{String.raw`4\pi r^2`}</M></>, value: `${fmtBig(area)} m²` },
          { label: <>Anteil <M>{String.raw`1\,\mathrm{m^2}/4\pi r^2`}</M></>, value: fmtFrac(frac) },
          { label: "Freiraumdämpfung", value: fmtDbVal(loss, 1), color: "var(--c-2)" },
          {
            label: "Punkte auf 1 m²",
            value: `${inside} von ${N_POINTS} (erwartet ${fmt(N_POINTS * frac, 3)})`,
            color: "var(--c-s)",
          },
        ]}
      />
      <div className="text-sm text-fg-2">
        Zerlegung wie im Kopf:{" "}
        <M>
          {String.raw`-10\log\frac{1\,\mathrm{m^2}}{4\pi r^2} = 10\log(4\pi) + 10\log\frac{r^2}{1\,\mathrm{m^2}} = ${tex(10 * Math.log10(4 * Math.PI))}\,\mathrm{dB} ${rM < 1 ? "-" : "+"} ${tex(Math.abs(20 * Math.log10(rM)))}\,\mathrm{dB}`}
        </M>
      </div>
    </div>
  );
}

function tex(v: number) {
  return fmt(Math.round(v * 10) / 10, 4).replace("−", "-").replace(",", "{,}");
}

function fmtBig(v: number) {
  if (v < 1e5) return fmtNum(v, 3);
  return fmtExp(v, 3);
}

function fmtFrac(v: number) {
  if (v >= 0.01) return `${fmt(v * 100, 3)} %`;
  return fmtExp(v, 3);
}
