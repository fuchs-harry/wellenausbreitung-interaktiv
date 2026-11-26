/**
 * Kapitel 5 – Oberflächenwelle. Physik-Funktionen, jeweils mit der Skriptum-Stelle.
 *
 * Koordinaten wie auf Folie 53 (S. 53): Grenzfläche x = 0, x zeigt NACH UNTEN in den
 * Quasileiter (Medium 1, x > 0), darüber das Quasidielektrikum (Medium 2, x < 0),
 * Ausbreitung in +z, ∂/∂y ≡ 0, µ1 = µ2 = µ0 (S. 55), Zeitabhängigkeit e^{jωt}.
 */
import { C, add, c, div, exp, instant, mul, neg, scale, sqrt, sqrtDecaying, conj, sub } from "@/lib/complex";
import { EPS0, MU0, SIGMA } from "@/lib/constants";

export { EPS0, MU0, SIGMA };

/** Trockener Erdboden aus dem Fragenkatalog (BSP 4): εr = 7, µr = 1, σ = 1,5 mS/m */
export const ERDBODEN = { epsR: 7, sigma: 1.5e-3 } as const;

export const omega = (f: number) => 2 * Math.PI * f;

// S. 53 / S. 56: s_i = σ_i / (ω ε_i)
export const lossFactor = (sigma: number, eps: number, w: number) => sigma / (w * eps);

// S. 53: δ_i = ε_i (1 − j s_i)
export const deltaC = (eps: number, s: number): C => c(eps, -eps * s);

export type Media = { epsR1: number; sigma1: number; epsR2?: number; sigma2?: number };

export type SurfaceWave = {
  w: number;
  eps1: number;
  eps2: number;
  sigma1: number;
  s1: number;
  s2: number;
  d1: C; // δ1
  d2: C; // δ2
  kz: C;
  kx1: C;
  kx2: C;
  kE2: number;
};

/**
 * Gl. (5.3) mit µ1 = µ2 = µ0 (S. 55):
 *   k_x1² = ω²µ0 δ1²/(δ1+δ2),  k_x2² = ω²µ0 δ2²/(δ1+δ2),  k_z² = ω²µ0 δ1δ2/(δ1+δ2)
 * Wurzelzweige: k_z mit Im ≤ 0 (e^{-jk_z z} klingt in +z ab); k_x1 mit Im > 0
 * (e^{+jk_x1 x} klingt im Quasileiter x > 0 ab, vgl. (5.4)); k_x2 aus der Randbedingung
 * δ1/k_x1 = δ2/k_x2 (S. 55, (5.3)) – damit klingt e^{+jk_x2 x} auch für x → −∞ ab.
 */
export function surfaceWave(f: number, m: Media): SurfaceWave {
  const w = omega(f);
  const eps1 = m.epsR1 * EPS0;
  const eps2 = (m.epsR2 ?? 1) * EPS0;
  const s1 = lossFactor(m.sigma1, eps1, w);
  const s2 = lossFactor(m.sigma2 ?? 0, eps2, w);
  const d1 = deltaC(eps1, s1);
  const d2 = deltaC(eps2, s2);
  const sum = add(d1, d2);
  const w2mu = w * w * MU0;
  const kz = sqrtDecaying(scale(div(mul(d1, d2), sum), w2mu));
  let kx1 = sqrt(scale(div(mul(d1, d1), sum), w2mu));
  if (kx1.im < 0) kx1 = neg(kx1);
  const kx2 = div(mul(kx1, d2), d1);
  return { w, eps1, eps2, sigma1: m.sigma1, s1, s2, d1, d2, kz, kx1, kx2, kE2: kE(w, eps2) };
}

// S. 56: k_E2 = ω √(ε2 µ0)  (Wellenzahl der TEM-Welle in Medium 2)
export const kE = (w: number, eps2: number) => w * Math.sqrt(eps2 * MU0);

// S. 56: k_z ≈ k_E2 (1 − j (1/(2 s1)) ε2/ε1),  k_z = β − jα
export const kzApprox = (sw: SurfaceWave): C => c(sw.kE2, -sw.kE2 * sw.eps2 / (2 * sw.s1 * sw.eps1));

// S. 56: α ≈ k_E2 (1/(2 s1)) ε2/ε1
export const alphaApprox = (sw: SurfaceWave) => (sw.kE2 * sw.eps2) / (2 * sw.s1 * sw.eps1);

// Gl. (5.4): k_x1 ≈ √(ωµ0σ1/2) (−1 + j)
export const kx1Approx = (w: number, sigma1: number): C => scale(c(-1, 1), Math.sqrt((w * MU0 * sigma1) / 2));

// Gl. (5.5), Betrag: |k_x2| ≈ ωε2 √(ωµ0/(2σ1)) · |1 − j|
export const kx2AbsApprox = (w: number, eps2: number, sigma1: number) => w * eps2 * Math.sqrt((w * MU0) / (2 * sigma1)) * Math.SQRT2;

// S. 57 (Erinnerung, (3.21)): Eindringtiefe d1 = √(2/(ωµ0σ1))
export const skinDepth = (f: number, sigma: number, mu = MU0) => Math.sqrt(2 / (omega(f) * mu * sigma));

// Gl. (5.11): ℝ1 = 1/(σ1 d1) = ℝ□
export const surfaceResistance = (sigma: number, d: number) => 1 / (sigma * d);

// Gl. (5.10): p = ½ |H_tang(0)|² ℝ1  (Verlustleistung pro Fläche)
export const lossPerArea = (hTang: number, R1: number) => 0.5 * hTang * hTang * R1;

// Gl. (5.12): R/l = (1/(2πa)) √(ωµ/(2σ1))  (Draht, a ≫ d1); X = R
export const wireRPerLength = (f: number, a: number, sigma: number, mu = MU0) =>
  Math.sqrt((omega(f) * mu) / (2 * sigma)) / (2 * Math.PI * a);

// S. 62: R0 = (1/σ1) · l/(a²π)  (Gleichstromwiderstand), hier pro Länge
export const wireR0PerLength = (a: number, sigma: number) => 1 / (sigma * a * a * Math.PI);

// Gl. (5.12): R/R0 = (a/2) √(ωµσ1/2) = a/(2 d1)
export const wireRatio = (a: number, d1: number) => a / (2 * d1);

export type Phasors = { Ez: C; Ex: C; Hy: C };

/**
 * Gl. (5.1), (5.2) mit A1 = A2 = A = 1 (S. 55), an der Stelle x (z = 0):
 *   E_zi = e^{jk_xi x},  E_xi = (k_z/k_xi) e^{jk_xi x},  H_yi = (ωδ_i/k_xi) e^{jk_xi x}
 * Medium 1 für x ≥ 0, Medium 2 für x < 0.
 */
export function phasors(sw: SurfaceWave, x: number): Phasors {
  const inCond = x >= 0;
  const kx = inCond ? sw.kx1 : sw.kx2;
  const d = inCond ? sw.d1 : sw.d2;
  const e = exp(mul(c(0, x), kx));
  return { Ez: e, Ex: mul(div(sw.kz, kx), e), Hy: mul(scale(div(d, kx), sw.w), e) };
}

/** Faktor e^{-jk_z z} aus dem Ansatz (5.1) */
export const zFactor = (sw: SurfaceWave, z: number): C => exp(mul(c(0, -z), sw.kz));

// S. 60a: T = ½ E × H*  →  T_x = −½ E_z H_y* (Verlustleistung), T_z = ½ E_x H_y* (transportierte Leistung)
export function poynting(p: Phasors): { Tx: C; Tz: C } {
  const hc = conj(p.Hy);
  return { Tx: scale(mul(p.Ez, hc), -0.5), Tz: scale(mul(p.Ex, hc), 0.5) };
}

// S. 58: Feldwellenwiderstand Z_W = E_x/H_y;  TM: Z_W,i = k_z/(ωδ_i)
export const zWave = (sw: SurfaceWave, medium: 1 | 2): C => div(sw.kz, scale(medium === 1 ? sw.d1 : sw.d2, sw.w));

// S. 58: Z_W2 ≈ η_E2 (1 + j s2/2),  η_E2 = √(µ0/ε2)
export const etaE = (eps: number) => Math.sqrt(MU0 / eps);

/**
 * Gl. (5.6) mit dem Grenzwert der Handnotiz nach S. 59b: ∫_0^X e^{jk_x1 x} dx = (e^{jk_x1 X} − 1)/(jk_x1)
 * → j/k_x1 für X → ∞.  I_z(X) = σ1 A1 b · (dieses Integral).
 */
export const currentIntegral = (kx1: C, X: number): C => div(sub(exp(mul(c(0, X), kx1)), c(1)), mul(c(0, 1), kx1));

/** Momentanwert Re{A e^{jωt}} (Definition der Zeitfunktion) */
export { instant };
