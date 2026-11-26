"use client";

import { useRef } from "react";
import { makeLUT, ThemeColors } from "@/lib/theme";
import { niceTicks } from "@/lib/math";
import { fmt } from "@/lib/format";
import { Canvas2D, drawLabel } from "./Canvas2D";

export type FieldMapScales = {
  /** data → canvas px */
  sx: (x: number) => number;
  sy: (y: number) => number;
  /** plot-area rectangle in canvas px */
  left: number;
  top: number;
  width: number;
  height: number;
  colors: ThemeColors;
};

/**
 * Heat map of a scalar field value(x, y), e.g. an instantaneous field component
 * Re{E(x,z) e^{jωt}} or a magnitude |E|. Diverging colormap for signed values
 * (blue = negative, gray = 0, red = positive), sequential for magnitudes.
 *
 *   <FieldMap
 *     xDomain={[0, 4]} yDomain={[-2, 2]} xLabel="z / λ" yLabel="x / λ"
 *     value={(z, x) => Math.cos(2 * Math.PI * z - wt)}
 *     overlay={(ctx, s) => { ... draw interface line, arrows ... }}
 *   />
 */
export function FieldMap({
  xDomain,
  yDomain,
  value,
  range = [-1, 1],
  colormap = "diverging",
  height = 300,
  cell = 3,
  xLabel,
  yLabel,
  overlay,
  colorbarLabel,
  ariaLabel,
  onPointer,
}: {
  xDomain: [number, number];
  yDomain: [number, number];
  /** value(x, y) — y axis points UP on screen */
  value: (x: number, y: number) => number;
  range?: [number, number];
  colormap?: "diverging" | "sequential";
  height?: number;
  /** cell size in CSS px (smaller = sharper, slower) */
  cell?: number;
  xLabel?: string;
  yLabel?: string;
  overlay?: (ctx: CanvasRenderingContext2D, s: FieldMapScales) => void;
  colorbarLabel?: string;
  ariaLabel?: string;
  /** Pointer events in DATA coordinates (x, y as in `value`). */
  onPointer?: (type: "down" | "move" | "up" | "hover", x: number, y: number) => void;
}) {
  const layout = useRef({ pw: 1, ph: 1 });
  const ml = yLabel ? 54 : 40;
  const mb = xLabel ? 42 : 26;
  const mt = 10;
  const mr = colorbarLabel !== undefined ? 64 : 14;

  return (
    <Canvas2D
      height={height}
      ariaLabel={ariaLabel}
      onPointer={
        onPointer &&
        ((type, px, py) => {
          const { pw, ph } = layout.current;
          const x = xDomain[0] + ((px - ml) / pw) * (xDomain[1] - xDomain[0]);
          const y = yDomain[0] + ((mt + ph - py) / ph) * (yDomain[1] - yDomain[0]);
          onPointer(type, x, y);
        })
      }
      draw={(ctx, { w, h, colors }) => {
        const pw = Math.max(10, w - ml - mr);
        const ph = Math.max(10, h - mt - mb);
        layout.current = { pw, ph };
        const sx = (x: number) => ml + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * pw;
        const sy = (y: number) => mt + ph - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * ph;

        const nx = Math.max(2, Math.ceil(pw / cell));
        const ny = Math.max(2, Math.ceil(ph / cell));
        const lut = getLUT(colors, colormap);
        const img = ctx.createImageData(nx, ny);
        const [r0, r1] = range;
        for (let j = 0; j < ny; j++) {
          const yv = yDomain[1] - ((j + 0.5) / ny) * (yDomain[1] - yDomain[0]);
          for (let i = 0; i < nx; i++) {
            const xv = xDomain[0] + ((i + 0.5) / nx) * (xDomain[1] - xDomain[0]);
            const v = value(xv, yv);
            let u = (v - r0) / (r1 - r0);
            if (!isFinite(u)) u = 0.5;
            const k = Math.max(0, Math.min(255, Math.round(u * 255)));
            const o = (j * nx + i) * 4;
            img.data[o] = lut[k * 3];
            img.data[o + 1] = lut[k * 3 + 1];
            img.data[o + 2] = lut[k * 3 + 2];
            img.data[o + 3] = 255;
          }
        }
        // draw via offscreen canvas so it scales smoothly
        const off = getOffscreen(nx, ny);
        off.getContext("2d")!.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, ml, mt, pw, ph);

        // frame + ticks
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 1;
        ctx.strokeRect(ml + 0.5, mt + 0.5, pw - 1, ph - 1);
        ctx.fillStyle = colors.fg2;
        ctx.font = "12px Geist, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (const t of niceTicks(xDomain[0], xDomain[1], Math.max(3, Math.round(pw / 90)))) {
          const X = sx(t);
          ctx.fillText(fmt(t, 3), X, mt + ph + 6);
        }
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (const t of niceTicks(yDomain[0], yDomain[1], Math.max(3, Math.round(ph / 50)))) {
          const Y = sy(t);
          ctx.fillText(fmt(t, 3), ml - 6, Y);
        }
        if (xLabel) {
          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          ctx.font = "13px Geist, system-ui, sans-serif";
          ctx.fillText(xLabel, ml + pw / 2, h - 6);
        }
        if (yLabel) {
          ctx.save();
          ctx.translate(14, mt + ph / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "13px Geist, system-ui, sans-serif";
          ctx.fillText(yLabel, 0, 0);
          ctx.restore();
        }

        // colorbar
        if (colorbarLabel !== undefined) {
          const bx = ml + pw + 14;
          const bw = 12;
          for (let j = 0; j < ph; j++) {
            const k = Math.round((1 - j / ph) * 255);
            ctx.fillStyle = `rgb(${lut[k * 3]},${lut[k * 3 + 1]},${lut[k * 3 + 2]})`;
            ctx.fillRect(bx, mt + j, bw, 1.5);
          }
          ctx.strokeStyle = colors.axis;
          ctx.strokeRect(bx + 0.5, mt + 0.5, bw - 1, ph - 1);
          ctx.fillStyle = colors.fg2;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.font = "11px Geist, system-ui, sans-serif";
          ctx.fillText(fmt(r1, 2), bx + bw + 3, mt);
          ctx.textBaseline = "bottom";
          ctx.fillText(fmt(r0, 2), bx + bw + 3, mt + ph);
          if (colorbarLabel) {
            drawLabel(ctx, colorbarLabel, bx + bw / 2, mt + ph / 2, colors, { align: "center", size: 11, color: colors.fg2 });
          }
        }

        if (overlay) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(ml, mt, pw, ph);
          ctx.clip();
          overlay(ctx, { sx, sy, left: ml, top: mt, width: pw, height: ph, colors });
          ctx.restore();
        }
      }}
    />
  );
}

/* LUT + offscreen canvas caches */
const lutCache = new Map<string, Uint8ClampedArray>();
function getLUT(colors: ThemeColors, kind: "diverging" | "sequential") {
  const key = `${kind}|${colors.divNeg}|${colors.divMid}|${colors.divPos}`;
  let l = lutCache.get(key);
  if (!l) {
    l = makeLUT(colors, kind);
    lutCache.set(key, l);
  }
  return l;
}
let offCanvas: HTMLCanvasElement | null = null;
function getOffscreen(w: number, h: number) {
  if (!offCanvas) offCanvas = document.createElement("canvas");
  if (offCanvas.width !== w) offCanvas.width = w;
  if (offCanvas.height !== h) offCanvas.height = h;
  return offCanvas;
}
