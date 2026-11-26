"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawLabel, type Canvas2DInfo } from "@/components/viz/Canvas2D";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { makeLUT } from "@/lib/theme";
import { clamp, niceTicks } from "@/lib/math";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { abs } from "@/lib/complex";
import { knifeEdgeE, shadowV, wavelength } from "./physics";

/* Daten in cm: Sender bei (−DS, 0), Schirm bei x = 0, Aufpunkte hinter dem Schirm. */
const DS = 91;
const X_DOM: [number, number] = [-DS, 160];
const Y_DOM: [number, number] = [-40, 40];
const MAG_MAX = 1.25;
const CELL = 2;
const LAB_RX = { x: 52.5, y: 0 };

type Layout = { ml: number; mt: number; pw: number; ph: number };

/** |E/E0| hinter dem Schirm: Gl. (10.4) mit d_e = x und Gl. (10.2) für jeden Aufpunkt. */
export function ShadowMap() {
  const [f, setF] = useState(10e9);
  const [hEdge, setHEdge] = useState(5);
  const [pt, setPt] = useState(LAB_RX);
  const cache = useRef<{ key: string; img: HTMLCanvasElement } | null>(null);
  const layout = useRef<Layout | null>(null);

  const lam = wavelength(f);
  const field = (xc: number, yc: number) => abs(knifeEdgeE(shadowV(xc / 100, yc / 100, hEdge / 100, DS / 100, lam)));
  const vPt = shadowV(pt.x / 100, pt.y / 100, hEdge / 100, DS / 100, lam);
  const magPt = abs(knifeEdgeE(vPt));

  const draw = (ctx: CanvasRenderingContext2D, { w, h, colors }: Canvas2DInfo) => {
    const ml = 44;
    const mr = 10;
    const mt = 8;
    const mb = 40;
    const pw = Math.max(20, w - ml - mr);
    const ph = Math.max(20, h - mt - mb);
    layout.current = { ml, mt, pw, ph };
    const sx = (x: number) => ml + ((x - X_DOM[0]) / (X_DOM[1] - X_DOM[0])) * pw;
    const sy = (y: number) => mt + ph - ((y - Y_DOM[0]) / (Y_DOM[1] - Y_DOM[0])) * ph;
    const x0 = sx(0);

    // Feldbild (nur hinter dem Schirm), gecacht pro Parametersatz
    const key = `${w}|${h}|${f}|${hEdge}|${colors.divMid}|${colors.divNeg}`;
    if (!cache.current || cache.current.key !== key) {
      const nx = Math.max(2, Math.ceil((sx(X_DOM[1]) - x0) / CELL));
      const ny = Math.max(2, Math.ceil(ph / CELL));
      const off = cache.current?.img ?? document.createElement("canvas");
      off.width = nx;
      off.height = ny;
      const octx = off.getContext("2d")!;
      const img = octx.createImageData(nx, ny);
      const lut = makeLUT(colors, "sequential");
      for (let j = 0; j < ny; j++) {
        const yc = Y_DOM[1] - ((j + 0.5) / ny) * (Y_DOM[1] - Y_DOM[0]);
        for (let i = 0; i < nx; i++) {
          const xc = ((i + 0.5) / nx) * X_DOM[1];
          const k = Math.round(clamp(field(xc, yc) / MAG_MAX, 0, 1) * 255);
          const o = (j * nx + i) * 4;
          img.data[o] = lut[k * 3];
          img.data[o + 1] = lut[k * 3 + 1];
          img.data[o + 2] = lut[k * 3 + 2];
          img.data[o + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      cache.current = { key, img: off };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(cache.current.img, x0, mt, sx(X_DOM[1]) - x0, ph);

    // Achsen
    ctx.strokeStyle = colors.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(ml + 0.5, mt + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = colors.fg2;
    ctx.font = "12px Geist, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (const t of niceTicks(X_DOM[0], X_DOM[1], Math.max(5, Math.round(pw / 70)))) ctx.fillText(fmt(t, 3), sx(t), mt + ph + 5);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const t of niceTicks(Y_DOM[0], Y_DOM[1], 4)) ctx.fillText(fmt(t, 3), ml - 6, sy(t));
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("x in cm (Schirm bei x = 0)", ml + pw / 2, h - 4);
    ctx.save();
    ctx.translate(12, mt + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("y in cm", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(ml, mt, pw, ph);
    ctx.clip();
    // Sichtachse und geometrische Schattengrenze (Gerade Sender → Kante)
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = colors.fg3;
    ctx.beginPath();
    ctx.moveTo(sx(-DS), sy(0));
    ctx.lineTo(sx(X_DOM[1]), sy(0));
    ctx.stroke();
    ctx.strokeStyle = colors.h;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx(-DS), sy(0));
    ctx.lineTo(sx(X_DOM[1]), sy((hEdge * (DS + X_DOM[1])) / DS));
    ctx.stroke();
    ctx.setLineDash([]);
    // Schirm
    ctx.fillStyle = colors.conductor;
    ctx.strokeStyle = colors.fg2;
    ctx.lineWidth = 1;
    ctx.fillRect(x0 - 3, sy(hEdge), 6, mt + ph - sy(hEdge));
    ctx.strokeRect(x0 - 3, sy(hEdge), 6, mt + ph - sy(hEdge));
    // Sender
    ctx.fillStyle = colors.fg;
    ctx.beginPath();
    ctx.arc(sx(-DS) + 6, sy(0), 5, 0, 2 * Math.PI);
    ctx.fill();
    drawLabel(ctx, "Sender", sx(-DS) + 14, sy(0) - 14, colors, { size: 12 });
    drawLabel(ctx, "Schirm", x0 - 8, sy(Y_DOM[0]) - 12, colors, { size: 12, align: "right" });
    drawLabel(ctx, "geometrische Schattengrenze", sx(X_DOM[1]) - 6, sy((hEdge * (DS + X_DOM[1])) / DS) - 12, colors, {
      size: 12,
      align: "right",
      color: colors.fg,
    });
    // Laborempfänger und Aufpunkt
    ctx.strokeStyle = colors.fg;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx(LAB_RX.x) - 4, sy(LAB_RX.y) - 4, 8, 8);
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx(pt.x), sy(pt.y), 6, 0, 2 * Math.PI);
    ctx.moveTo(sx(pt.x) - 10, sy(pt.y));
    ctx.lineTo(sx(pt.x) + 10, sy(pt.y));
    ctx.moveTo(sx(pt.x), sy(pt.y) - 10);
    ctx.lineTo(sx(pt.x), sy(pt.y) + 10);
    ctx.stroke();
    ctx.restore();
  };

  const onPointer = (type: "down" | "move" | "up" | "hover", px: number, py: number) => {
    const L = layout.current;
    if (!L || type === "up") return;
    const x = X_DOM[0] + ((px - L.ml) / L.pw) * (X_DOM[1] - X_DOM[0]);
    const y = Y_DOM[0] + ((L.mt + L.ph - py) / L.ph) * (Y_DOM[1] - Y_DOM[0]);
    if (x <= 0.5 || x > X_DOM[1] || y < Y_DOM[0] || y > Y_DOM[1]) return;
    setPt({ x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2 });
  };

  return (
    <div className="flex flex-col gap-4">
      <Canvas2D
        height={300}
        draw={draw}
        onPointer={onPointer}
        ariaLabel="Betrag von E/E0 hinter dem Schirm als Farbbild mit Sender, Schirm und geometrischer Schattengrenze"
      />
      <div className="flex flex-wrap items-center gap-2 text-xs text-fg-2">
        <span>|E/E₀|:</span>
        <span>0</span>
        <span className="h-2.5 w-40 rounded-sm" style={{ background: "linear-gradient(to right, var(--div-mid), var(--div-neg))" }} />
        <span>{fmt(MAG_MAX, 3)}</span>
        <span className="ml-3 inline-block h-2.5 w-2.5 border border-fg" /> <span>Empfänger im Laborversuch</span>
      </div>
      <Controls cols={2}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e9} max={1e11} log format={(x) => fmtSI(x, "Hz")} />
        <Slider label="Kantenhöhe (über der Achse)" value={hEdge} onChange={setHEdge} min={-20} max={20} step={0.5} format={(x) => `${fmtFixed(x, 1)} cm`} />
      </Controls>
      <Readout
        items={[
          { label: "Aufpunkt", value: `x = ${fmtFixed(pt.x, 1)} cm, y = ${fmtFixed(pt.y, 1)} cm` },
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>v</M>, value: fmtFixed(vPt, 3) },
          { label: <M>{String.raw`20\log|E/E_0|`}</M>, value: `${fmtFixed(20 * Math.log10(magPt), 2)} dB` },
        ]}
      />
    </div>
  );
}
