"use client";

import { makeLUT, ThemeColors } from "@/lib/theme";
import { niceTicks } from "@/lib/math";
import { fmt } from "@/lib/format";
import { Canvas2D } from "@/components/viz/Canvas2D";

/**
 * Local variant of the shared FieldMap for Kapitel 4: the vertical axis is z and points
 * DOWN (as in Bild 4.1: Medium 1 oben bei z < 0, Medium 2 unten bei z > 0), and the
 * x-range is widened/narrowed so that 1 unit in x has the same length on screen as 1 unit
 * in z (angles and wavefronts are drawn undistorted). value() may return NaN to mark a
 * conductor region (drawn in the --conductor color).
 */
export type ZScales = {
  sx: (x: number) => number;
  sz: (z: number) => number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** actual x-domain after the equal-aspect adjustment */
  x0: number;
  x1: number;
  colors: ThemeColors;
};

export function FieldMapZ({
  x0,
  zDomain,
  value,
  range,
  height = 300,
  cell = 3,
  xLabel,
  zLabel,
  overlay,
  colorbarLabel,
  ariaLabel,
  maxX,
}: {
  /** left end of the x-axis; the right end follows from the aspect ratio */
  x0: number;
  /** [top, bottom] — z grows downward */
  zDomain: [number, number];
  value: (x: number, z: number) => number;
  range: [number, number];
  height?: number;
  cell?: number;
  xLabel?: string;
  zLabel?: string;
  overlay?: (ctx: CanvasRenderingContext2D, s: ZScales) => void;
  colorbarLabel?: string;
  ariaLabel?: string;
  /** optional cap for the right end of the x-axis */
  maxX?: number;
}) {
  const ml = zLabel ? 54 : 40;
  const mb = xLabel ? 42 : 26;
  const mt = 10;
  const mr = colorbarLabel !== undefined ? 60 : 14;

  return (
    <Canvas2D
      height={height}
      ariaLabel={ariaLabel}
      draw={(ctx, { w, h, colors }) => {
        const pw = Math.max(10, w - ml - mr);
        const ph = Math.max(10, h - mt - mb);
        const [z0, z1] = zDomain;
        const pxPerUnit = ph / (z1 - z0);
        let x1 = x0 + pw / pxPerUnit;
        if (maxX !== undefined && x1 > maxX) x1 = maxX;
        const pwUsed = (x1 - x0) * pxPerUnit;
        const sx = (x: number) => ml + (x - x0) * pxPerUnit;
        const sz = (z: number) => mt + (z - z0) * pxPerUnit;

        const nx = Math.max(2, Math.ceil(pwUsed / cell));
        const nz = Math.max(2, Math.ceil(ph / cell));
        const lut = makeLUT(colors, "diverging");
        const cond = hexToRgb(colors.conductor);
        const img = ctx.createImageData(nx, nz);
        const [r0, r1] = range;
        for (let j = 0; j < nz; j++) {
          const zv = z0 + ((j + 0.5) / nz) * (z1 - z0);
          for (let i = 0; i < nx; i++) {
            const xv = x0 + ((i + 0.5) / nx) * (x1 - x0);
            const v = value(xv, zv);
            const o = (j * nx + i) * 4;
            if (Number.isNaN(v)) {
              img.data[o] = cond[0];
              img.data[o + 1] = cond[1];
              img.data[o + 2] = cond[2];
            } else {
              let u = (v - r0) / (r1 - r0);
              if (!isFinite(u)) u = 0.5;
              const k = Math.max(0, Math.min(255, Math.round(u * 255)));
              img.data[o] = lut[k * 3];
              img.data[o + 1] = lut[k * 3 + 1];
              img.data[o + 2] = lut[k * 3 + 2];
            }
            img.data[o + 3] = 255;
          }
        }
        const off = getOffscreen(nx, nz);
        off.getContext("2d")!.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, ml, mt, pwUsed, ph);

        // frame + ticks
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 1;
        ctx.strokeRect(ml + 0.5, mt + 0.5, pwUsed - 1, ph - 1);
        ctx.fillStyle = colors.fg2;
        ctx.font = "12px Geist, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (const t of niceTicks(x0, x1, Math.max(3, Math.round(pwUsed / 80)))) ctx.fillText(fmt(t, 3), sx(t), mt + ph + 6);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (const t of niceTicks(z0, z1, Math.max(3, Math.round(ph / 50)))) ctx.fillText(fmt(t, 3), ml - 6, sz(t));
        if (xLabel) {
          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          ctx.font = "13px Geist, system-ui, sans-serif";
          ctx.fillText(xLabel, ml + pwUsed / 2, h - 6);
        }
        if (zLabel) {
          ctx.save();
          ctx.translate(14, mt + ph / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "13px Geist, system-ui, sans-serif";
          ctx.fillText(zLabel, 0, 0);
          ctx.restore();
        }

        // colorbar
        if (colorbarLabel !== undefined) {
          const bx = ml + pwUsed + 12;
          const bw = 11;
          for (let j = 0; j < ph; j++) {
            const k = Math.round((1 - j / ph) * 255);
            ctx.fillStyle = `rgb(${lut[k * 3]},${lut[k * 3 + 1]},${lut[k * 3 + 2]})`;
            ctx.fillRect(bx, mt + j, bw, 1.5);
          }
          ctx.strokeStyle = colors.axis;
          ctx.strokeRect(bx + 0.5, mt + 0.5, bw - 1, ph - 1);
          ctx.fillStyle = colors.fg2;
          ctx.textAlign = "left";
          ctx.font = "11px Geist, system-ui, sans-serif";
          ctx.textBaseline = "top";
          ctx.fillText(fmt(r1, 2), bx + bw + 3, mt);
          ctx.textBaseline = "middle";
          ctx.fillText("0", bx + bw + 3, mt + ph / 2);
          ctx.textBaseline = "bottom";
          ctx.fillText(fmt(r0, 2), bx + bw + 3, mt + ph);
          if (colorbarLabel) {
            ctx.save();
            ctx.translate(bx + bw + 30, mt + ph / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(colorbarLabel, 0, 0);
            ctx.restore();
          }
        }

        if (overlay) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(ml, mt, pwUsed, ph);
          ctx.clip();
          overlay(ctx, { sx, sz, left: ml, top: mt, width: pwUsed, height: ph, x0, x1, colors });
          ctx.restore();
        }
      }}
    />
  );
}

function hexToRgb(hex: string): [number, number, number] {
  let s = hex.replace("#", "").trim();
  if (s.length === 3) s = s.split("").map((ch) => ch + ch).join("");
  const n = parseInt(s.slice(0, 6), 16);
  if (Number.isNaN(n)) return [160, 160, 160];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

let offCanvas: HTMLCanvasElement | null = null;
function getOffscreen(w: number, h: number) {
  if (!offCanvas) offCanvas = document.createElement("canvas");
  if (offCanvas.width !== w) offCanvas.width = w;
  if (offCanvas.height !== h) offCanvas.height = h;
  return offCanvas;
}
