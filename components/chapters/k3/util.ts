/** Small drawing helpers for Kapitel 3 (no physics). */

/** Round SVG coordinates (avoids hydration mismatches from long floats). */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Smallest "nice" value ≥ v from the series 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 × 10ⁿ. */
export function niceCeil(v: number): number {
  if (!(v > 0) || !isFinite(v)) return 1;
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const s = steps.find((x) => x >= m - 1e-9) ?? 10;
  return s * 10 ** e;
}

/** Pick a length unit for an axis that spans [0, Z] metres. */
export function lengthUnit(Z: number): { f: number; u: string } {
  if (Z >= 1) return { f: 1, u: "m" };
  if (Z >= 1e-3) return { f: 1e3, u: "mm" };
  if (Z >= 1e-6) return { f: 1e6, u: "µm" };
  return { f: 1e9, u: "nm" };
}
