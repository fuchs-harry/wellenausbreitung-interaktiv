/** Numeric helpers shared by all visualizations. */

export const TAU = 2 * Math.PI;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const deg2rad = (d: number) => (d * Math.PI) / 180;
export const rad2deg = (r: number) => (r * 180) / Math.PI;

export function linspace(a: number, b: number, n: number): number[] {
  if (n < 2) return [a];
  const out = new Array<number>(n);
  const step = (b - a) / (n - 1);
  for (let i = 0; i < n; i++) out[i] = a + i * step;
  return out;
}

export function logspace(a: number, b: number, n: number): number[] {
  return linspace(Math.log10(a), Math.log10(b), n).map((e) => 10 ** e);
}

/** Power ratio → dB  (10·log10) */
export const db10 = (ratio: number) => 10 * Math.log10(ratio);
/** Field (amplitude) ratio → dB  (20·log10) */
export const db20 = (ratio: number) => 20 * Math.log10(ratio);
export const fromDb10 = (db: number) => 10 ** (db / 10);
export const fromDb20 = (db: number) => 10 ** (db / 20);

/** "Nice" linear axis ticks (1-2-5 steps). */
export function niceTicks(min: number, max: number, count = 6): number[] {
  if (!isFinite(min) || !isFinite(max) || min === max) return [min];
  if (min > max) [min, max] = [max, min]; // reversed domains (e.g. an axis pointing down)
  const span = max - min;
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const first = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = first; v <= max + step * 1e-9; v += step) {
    ticks.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  }
  return ticks;
}

/** Decade ticks for log axes. */
export function logTicks(min: number, max: number): number[] {
  const a = Math.floor(Math.log10(min));
  const b = Math.ceil(Math.log10(max));
  const out: number[] = [];
  for (let e = a; e <= b; e++) {
    const v = 10 ** e;
    if (v >= min * 0.999 && v <= max * 1.001) out.push(v);
  }
  return out;
}

/** Deterministic PRNG (mulberry32). Never use Math.random() during render. */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
