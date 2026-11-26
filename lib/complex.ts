/**
 * Minimal complex arithmetic (engineering convention: imaginary unit "j").
 * Plain objects, no classes — cheap to create inside render loops.
 */
export type C = { re: number; im: number };

export const c = (re: number, im = 0): C => ({ re, im });
export const J: C = { re: 0, im: 1 };
export const ONE: C = { re: 1, im: 0 };
export const ZERO: C = { re: 0, im: 0 };

export const add = (a: C, b: C): C => ({ re: a.re + b.re, im: a.im + b.im });
export const sub = (a: C, b: C): C => ({ re: a.re - b.re, im: a.im - b.im });
export const mul = (a: C, b: C): C => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const div = (a: C, b: C): C => {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
};
export const scale = (a: C, s: number): C => ({ re: a.re * s, im: a.im * s });
export const neg = (a: C): C => ({ re: -a.re, im: -a.im });
export const conj = (a: C): C => ({ re: a.re, im: -a.im });
export const inv = (a: C): C => div(ONE, a);

export const abs = (a: C): number => Math.hypot(a.re, a.im);
export const abs2 = (a: C): number => a.re * a.re + a.im * a.im;
/** Argument in (-π, π]. */
export const arg = (a: C): number => Math.atan2(a.im, a.re);

export const fromPolar = (r: number, phi: number): C => ({
  re: r * Math.cos(phi),
  im: r * Math.sin(phi),
});

/** e^{z} */
export const exp = (z: C): C => fromPolar(Math.exp(z.re), z.im);
/** e^{jφ} for real φ */
export const expj = (phi: number): C => ({ re: Math.cos(phi), im: Math.sin(phi) });

/** Principal square root (Re ≥ 0). Choose the branch you need explicitly with `neg`. */
export const sqrt = (z: C): C => {
  const r = abs(z);
  if (r === 0) return ZERO;
  // principal branch, numerically stable (no cancellation near the negative real axis)
  if (z.re >= 0) {
    const t = Math.sqrt((r + z.re) / 2);
    return { re: t, im: z.im / (2 * t) };
  }
  const t = Math.sqrt((r - z.re) / 2);
  return { re: Math.abs(z.im) / (2 * t), im: (z.im < 0 ? -1 : 1) * t };
};

/** Square root with Im ≤ 0 — the branch that gives decaying e^{-jkz} for passive media. */
export const sqrtDecaying = (z: C): C => {
  const s = sqrt(z);
  return s.im > 0 ? neg(s) : s;
};

export const sqr = (a: C): C => mul(a, a);

/** Re{ A · e^{jωt} } — instantaneous value of a phasor A at phase ωt. */
export const instant = (A: C, wt: number): number => A.re * Math.cos(wt) - A.im * Math.sin(wt);
