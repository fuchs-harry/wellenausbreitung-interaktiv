"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { C, abs, expj, mul } from "@/lib/complex";
import { niceTicks } from "@/lib/math";
import { fmt, fmtSI } from "@/lib/format";
import { makeLUT, ThemeColors } from "@/lib/theme";
import { ERDBODEN, Phasors, phasors, surfaceWave, zFactor } from "./physics";
import { fmtHz, fmtLen } from "./util";

const HEIGHT = 340;
const ML = 76;
const MR = 12;
const MT = 10;
const MB = 40;
const AIR_FRAC = 0.56; // Anteil der Zeichenfläche für Medium 2 (oben)
const CELL = 4;

let lutCache: { key: string; lut: Uint8ClampedArray } | null = null;
function lutFor(colors: ThemeColors) {
  const key = `${colors.divNeg}|${colors.divMid}|${colors.divPos}`;
  if (!lutCache || lutCache.key !== key) lutCache = { key, lut: makeLUT(colors, "diverging") };
  return lutCache.lut;
}
let off: HTMLCanvasElement | null = null;

/**
 * Abb. 3: Momentanbild der Oberflächenwelle aus (5.1)/(5.2) mit k_x1, k_x2, k_z aus (5.3).
 * Farbe: h_y(x, z, t), Pfeile: Richtung von e(x, z, t). Oben (Luft) ist der Maßstab in x und z
 * gleich; unten (Quasileiter) ist die Tiefe in Einheiten von d1 gestreckt.
 */
export function SurfaceWaveField() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState(2e5);
  const [sigma1, setSigma1] = useState<number>(ERDBODEN.sigma);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.4 * t;

  const sw = useMemo(() => surfaceWave(f, { epsR1: ERDBODEN.epsR, sigma1 }), [f, sigma1]);
  const lambda = (2 * Math.PI) / sw.kz.re;
  const dCond = 1 / sw.kx1.im; // Abklingtiefe im Quasileiter (≈ d1)
  const hAir = 1 / Math.abs(sw.kx2.im); // Abklinghöhe in Luft
  const p0air = phasors(sw, -1e-12);
  const p0cond = phasors(sw, 0);
  const hyNorm = abs(p0cond.Hy);
  const eNorm = (p: Phasors) => Math.hypot(abs(p.Ez), abs(p.Ex));
  const nAir = eNorm(p0air);
  const nCond = eNorm(p0cond);

  const draw = (ctx: CanvasRenderingContext2D, { w, h, colors }: { w: number; h: number; colors: ThemeColors }) => {
    const pw = Math.max(40, w - ML - MR);
    const ph = h - MT - MB;
    const airPx = Math.round(ph * AIR_FRAC);
    const condPx = ph - airPx;
    const zMax = 2 * lambda;
    const pxPerM = pw / zMax; // isotrop in Luft
    const xAirMax = airPx / pxPerM; // sichtbare Höhe über dem Boden in m
    const xCondMax = 3 * dCond;
    const yInterface = MT + airPx;
    // Bildschirm-y → physikalisches x (x nach unten, Medium 2 bei x < 0)
    const xOf = (py: number) => (py < yInterface ? -(yInterface - py) / pxPerM : ((py - yInterface) / condPx) * xCondMax);
    const sz = (z: number) => ML + z * pxPerM;
    const syAir = (x: number) => yInterface + x * pxPerM; // x < 0
    const syCond = (x: number) => yInterface + (x / xCondMax) * condPx;

    // --- Farbkarte h_y
    const nx = Math.ceil(pw / CELL);
    const ny = Math.ceil(ph / CELL);
    const zf: C[] = [];
    for (let i = 0; i < nx; i++) zf.push(zFactor(sw, ((i + 0.5) / nx) * zMax));
    const lut = lutFor(colors);
    const img = ctx.createImageData(nx, ny);
    const rot = expj(wt);
    const range = 1.5;
    for (let j = 0; j < ny; j++) {
      const x = xOf(MT + ((j + 0.5) / ny) * ph);
      const row = mul(phasors(sw, x).Hy, rot);
      for (let i = 0; i < nx; i++) {
        const v = (row.re * zf[i].re - row.im * zf[i].im) / hyNorm;
        const k = Math.max(0, Math.min(255, Math.round(((v / range + 1) / 2) * 255)));
        const o = (j * nx + i) * 4;
        img.data[o] = lut[k * 3];
        img.data[o + 1] = lut[k * 3 + 1];
        img.data[o + 2] = lut[k * 3 + 2];
        img.data[o + 3] = 255;
      }
    }
    if (!off) off = document.createElement("canvas");
    off.width = nx;
    off.height = ny;
    off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, ML, MT, pw, ph);

    // --- E-Pfeile (Richtung exakt, Länge je Medium normiert)
    const nCols = Math.max(6, Math.round(pw / 46));
    const step = pw / nCols;
    const drawE = (x: number, py: number, norm: number) => {
      const p = phasors(sw, x);
      for (let i = 0; i < nCols; i++) {
        const z = ((i + 0.5) / nCols) * zMax;
        const e = mul(zFactor(sw, z), rot);
        const ez = (p.Ez.re * e.re - p.Ez.im * e.im) / norm;
        const ex = (p.Ex.re * e.re - p.Ex.im * e.im) / norm;
        const L = step * 0.62;
        const cx = sz(z);
        drawArrow(ctx, cx - (ez * L) / 2, py - (ex * L) / 2, cx + (ez * L) / 2, py + (ex * L) / 2, colors.surface, 4.5, 8);
        drawArrow(ctx, cx - (ez * L) / 2, py - (ex * L) / 2, cx + (ez * L) / 2, py + (ex * L) / 2, colors.e, 2, 7);
      }
    };
    for (const fr of [0.22, 0.55, 0.85]) {
      const x = -xAirMax * (1 - fr);
      drawE(x, syAir(x), nAir);
    }
    for (const xr of [0.35, 1.05, 1.9]) drawE(xr * dCond, syCond(xr * dCond), nCond);

    // --- Rahmen, Grenzfläche, Achsen
    ctx.strokeStyle = colors.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(ML + 0.5, MT + 0.5, pw - 1, ph - 1);
    ctx.strokeStyle = colors.fg;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ML, yInterface);
    ctx.lineTo(ML + pw, yInterface);
    ctx.stroke();
    ctx.fillStyle = colors.fg2;
    ctx.font = "12px Geist, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const tv of niceTicks(-xAirMax, 0, 3)) {
      if (tv > -xAirMax * 0.08 || tv < -xAirMax) continue;
      ctx.fillText(fmtSI(tv, "m", 2), ML - 6, syAir(tv));
    }
    ctx.fillText("0", ML - 6, yInterface);
    for (const k of [1, 2]) ctx.fillText(k === 1 ? "d₁" : `${k}d₁`, ML - 6, syCond(k * dCond));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (const k of [0, 0.5, 1, 1.5, 2]) ctx.fillText(k === 0 ? "0" : `${fmt(k, 2)}λ`, sz(k * lambda), MT + ph + 6);
    ctx.font = "13px Geist, system-ui, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("z", ML + pw / 2, h - 6);
    ctx.save();
    ctx.translate(11, MT + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = "middle";
    ctx.fillText("x  (zeigt nach unten)", 0, 0);
    ctx.restore();
    drawLabel(ctx, "Medium 2: Luft (Quasidielektrikum)", ML + 8, MT + 12, colors, { size: 12 });
    drawLabel(ctx, "Medium 1: Erdboden (Quasileiter) – Tiefe gestreckt", ML + 8, MT + ph - 12, colors, { size: 12 });
    drawArrow(ctx, ML + pw - 70, MT + 14, ML + pw - 14, MT + 14, colors.fg, 2, 8);
    drawLabel(ctx, "z", ML + pw - 76, MT + 14, colors, { size: 12, align: "right" });
  };

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Canvas2D
        height={HEIGHT}
        draw={draw}
        ariaLabel="Animiertes Feldbild der Oberflächenwelle: magnetisches Feld h_y als Farbe, elektrisches Feld als Pfeile, oben Luft, unten Erdboden"
      />
      <Legend
        items={[
          { label: "Pfeile: Richtung von e(x, z, t), Länge je Medium normiert", color: "var(--c-e)" },
          { label: "Farbe: h_y (rot > 0, blau < 0)", color: "var(--div-pos)" },
          { label: "Grenzfläche x = 0", color: "var(--fg)" },
        ]}
      />
      <Controls cols={2}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e4} max={1e7} log format={fmtHz} />
        <Slider label={<M>{String.raw`\sigma_1`}</M>} value={sigma1} onChange={setSigma1} min={1e-4} max={1} log format={(v) => fmtSI(v, "S/m", 3)} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda = 2\pi/\beta`}</M>, value: fmtLen(lambda) },
          { label: <M>{String.raw`s_1`}</M>, value: fmt(sw.s1, 3) },
          { label: <M>{String.raw`1/\Im\{k_{x1}\}\ (\approx d_1)`}</M>, value: fmtLen(dCond) },
          { label: <M>{String.raw`1/|\Im\{k_{x2}\}|`}</M>, value: `${fmtLen(hAir)} = ${fmt(hAir / lambda, 3)} λ` },
          { label: <M>{String.raw`|E_{x2}/E_{z2}|`}</M>, value: fmt(abs(p0air.Ex) / abs(p0air.Ez), 3) },
          { label: <M>{String.raw`|E_{z1}/E_{x1}|`}</M>, value: fmt(abs(p0cond.Ez) / abs(p0cond.Ex), 3) },
        ]}
      />
    </div>
  );
}
