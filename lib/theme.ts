"use client";

import { useEffect, useState } from "react";

/** Resolved color tokens for canvas drawing (SVG can use var(--…) directly). */
export type ThemeColors = {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  grid: string;
  axis: string;
  fg: string;
  fg2: string;
  fg3: string;
  accent: string;
  e: string;
  h: string;
  s: string;
  series: string[]; // --c-1 … --c-8
  divNeg: string;
  divMid: string;
  divPos: string;
  medium1: string;
  medium2: string;
  conductor: string;
  dark: boolean;
};

const LIGHT: ThemeColors = {
  bg: "#f6f5f2",
  surface: "#fcfcfb",
  surface2: "#f0efec",
  border: "#e2e0da",
  grid: "#ebe9e4",
  axis: "#8a8880",
  fg: "#0b0b0b",
  fg2: "#52514e",
  fg3: "#7a7973",
  accent: "#2a78d6",
  e: "#2a78d6",
  h: "#eb6834",
  s: "#1baf7a",
  series: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"],
  divNeg: "#184f95",
  divMid: "#f0efec",
  divPos: "#b8322f",
  medium1: "#fcfcfb",
  medium2: "#e9eef6",
  conductor: "#c9c6bd",
  dark: false,
};

function read(): ThemeColors {
  if (typeof window === "undefined") return LIGHT;
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
  return {
    bg: v("--bg", LIGHT.bg),
    surface: v("--surface", LIGHT.surface),
    surface2: v("--surface-2", LIGHT.surface2),
    border: v("--border", LIGHT.border),
    grid: v("--grid", LIGHT.grid),
    axis: v("--axis", LIGHT.axis),
    fg: v("--fg", LIGHT.fg),
    fg2: v("--fg-2", LIGHT.fg2),
    fg3: v("--fg-3", LIGHT.fg3),
    accent: v("--accent", LIGHT.accent),
    e: v("--c-e", LIGHT.e),
    h: v("--c-h", LIGHT.h),
    s: v("--c-s", LIGHT.s),
    series: LIGHT.series.map((fb, i) => v(`--c-${i + 1}`, fb)),
    divNeg: v("--div-neg", LIGHT.divNeg),
    divMid: v("--div-mid", LIGHT.divMid),
    divPos: v("--div-pos", LIGHT.divPos),
    medium1: v("--medium-1", LIGHT.medium1),
    medium2: v("--medium-2", LIGHT.medium2),
    conductor: v("--conductor", LIGHT.conductor),
    dark: cs.getPropertyValue("color-scheme").includes("dark"),
  };
}

/**
 * Theme colors for <canvas>. Re-reads when the OS color scheme or the
 * data-theme attribute changes. Returns light defaults during SSR.
 */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(LIGHT);
  useEffect(() => {
    const update = () => setColors(read());
    update();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => {
      mq.removeEventListener("change", update);
      mo.disconnect();
    };
  }, []);
  return colors;
}

/* ---------- colormaps ---------- */

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [128, 128, 128];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Interpolate between hex colors; t in [0,1]. Returns "rgb(r,g,b)". */
export function mixHex(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const r = Math.round(A[0] + (B[0] - A[0]) * t);
  const g = Math.round(A[1] + (B[1] - A[1]) * t);
  const bl = Math.round(A[2] + (B[2] - A[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

/**
 * 256-entry RGB lookup table.
 *  - "diverging": index 0 = most negative (--div-neg), 128 = zero (--div-mid), 255 = most positive (--div-pos)
 *  - "sequential": index 0 = zero (--div-mid) → 255 = max (--div-neg, i.e. blue)
 */
export function makeLUT(colors: ThemeColors, kind: "diverging" | "sequential"): Uint8ClampedArray {
  const lut = new Uint8ClampedArray(256 * 3);
  const neg = hexToRgb(colors.divNeg);
  const mid = hexToRgb(colors.divMid);
  const pos = hexToRgb(colors.divPos);
  for (let i = 0; i < 256; i++) {
    let from: number[], to: number[], t: number;
    if (kind === "diverging") {
      const u = i / 255;
      if (u < 0.5) {
        from = neg;
        to = mid;
        t = u / 0.5;
      } else {
        from = mid;
        to = pos;
        t = (u - 0.5) / 0.5;
      }
    } else {
      from = mid;
      to = neg;
      t = i / 255;
    }
    lut[i * 3] = from[0] + (to[0] - from[0]) * t;
    lut[i * 3 + 1] = from[1] + (to[1] - from[1]) * t;
    lut[i * 3 + 2] = from[2] + (to[2] - from[2]) * t;
  }
  return lut;
}
