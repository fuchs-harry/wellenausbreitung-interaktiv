"use client";

/* Small canvas helpers shared by the Kapitel-6 field pictures (pure drawing, no physics). */

import { makeLUT, ThemeColors } from "@/lib/theme";

const lutCache = new Map<string, Uint8ClampedArray>();
function lut(colors: ThemeColors) {
  const key = `${colors.divNeg}|${colors.divMid}|${colors.divPos}`;
  let l = lutCache.get(key);
  if (!l) {
    l = makeLUT(colors, "diverging");
    lutCache.set(key, l);
  }
  return l;
}

let off: HTMLCanvasElement | null = null;

/**
 * Diverging heat map into the pixel rectangle (x0, y0, w, h).
 * value(u, v) gets normalised coordinates u, v ∈ [0, 1] (u → right, v → down) and returns a value in [−1, 1].
 */
export function heatRect(
  ctx: CanvasRenderingContext2D,
  colors: ThemeColors,
  x0: number,
  y0: number,
  w: number,
  h: number,
  value: (u: number, v: number) => number,
  cell = 3,
) {
  const nx = Math.max(2, Math.ceil(w / cell));
  const ny = Math.max(2, Math.ceil(h / cell));
  const L = lut(colors);
  const img = ctx.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) {
    const v = (j + 0.5) / ny;
    for (let i = 0; i < nx; i++) {
      const val = value((i + 0.5) / nx, v);
      let k = Math.round(((isFinite(val) ? val : 0) * 0.5 + 0.5) * 255);
      k = Math.max(0, Math.min(255, k));
      const o = (j * nx + i) * 4;
      img.data[o] = L[k * 3];
      img.data[o + 1] = L[k * 3 + 1];
      img.data[o + 2] = L[k * 3 + 2];
      img.data[o + 3] = 255;
    }
  }
  if (!off) off = document.createElement("canvas");
  if (off.width !== nx) off.width = nx;
  if (off.height !== ny) off.height = ny;
  off.getContext("2d")!.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, x0, y0, w, h);
}

/** Arrow centred on (cx, cy) with vector (dx, dy) in pixels; optional halo colour for contrast on heat maps. */
export function centredArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  color: string,
  width = 1.6,
  halo?: string,
) {
  const len = Math.hypot(dx, dy);
  if (len < 1.2) return;
  if (halo) centredArrow(ctx, cx, cy, dx * 1.04, dy * 1.04, halo, width + 2.2);
  const x1 = cx - dx / 2;
  const y1 = cy - dy / 2;
  const x2 = cx + dx / 2;
  const y2 = cy + dy / 2;
  const ux = dx / len;
  const uy = dy / len;
  const hl = Math.min(6, len * 0.45);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * hl * 0.7, y2 - uy * hl * 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * hl - uy * hl * 0.5, y2 - uy * hl + ux * hl * 0.5);
  ctx.lineTo(x2 - ux * hl + uy * hl * 0.5, y2 - uy * hl - ux * hl * 0.5);
  ctx.closePath();
  ctx.fill();
}

/** Metal wall frame around a rectangle (conductor colour). */
export function wallFrame(ctx: CanvasRenderingContext2D, colors: ThemeColors, x: number, y: number, w: number, h: number, t = 5) {
  ctx.fillStyle = colors.conductor;
  ctx.fillRect(x - t, y - t, w + 2 * t, t);
  ctx.fillRect(x - t, y + h, w + 2 * t, t);
  ctx.fillRect(x - t, y, t, h);
  ctx.fillRect(x + w, y, t, h);
  ctx.strokeStyle = colors.axis;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
}

const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
/** "TE", 1, 0 → "TE₁₀" */
export const sub = (s: string | number) => String(s).split("").map((c) => SUB[c] ?? c).join("");
export const modeName = (type: string, ...idx: number[]) => `${type}${sub(idx.join(""))}`;
