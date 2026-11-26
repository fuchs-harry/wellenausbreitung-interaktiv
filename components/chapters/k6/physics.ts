/**
 * Kapitel 6 – Hohlleiter. Every function implements an equation from the
 * Gesamtfoliensatz 2022/23 (S. 115–138), the Übung or – where Kapitel 6 refers
 * back to it – Kapitel 3/5. SI units throughout (m, Hz, Ω, S/m).
 *
 * Coordinates as on S. 115: origin in the upper left inner corner, x along the
 * broad side a, y downward along b, z into the guide (propagation direction).
 */
import { C0, ETA0, MU0 } from "@/lib/constants";

const PI = Math.PI;

/** X-Band-Hohlleiter, S. 127: a = 0,9″ = 22,86 mm, b = 0,4″ = 10,16 mm */
export const XBAND = { a: 22.86e-3, b: 10.16e-3 };

/** 1 Np ≙ 20·log10(e) dB ≈ 8,7 dB (handschriftlich S. 130) */
export const NP_TO_DB = 20 / Math.LN10;

/* ------------------------------------------------------------------ 6.1.1 */

/** Lichtgeschwindigkeit im Füllmedium, Gl. (6.9): c = c0/√(µr εr) */
export const cMedium = (er = 1, mur = 1) => C0 / Math.sqrt(er * mur);

/** Freie Wellenlänge im Medium, S. 117: f = c/λ */
export const lambdaFree = (f: number, er = 1, mur = 1) => cMedium(er, mur) / f;

/** Gl. (6.5): k = 2π/λ = ω√(εµ) */
export const kFree = (f: number, er = 1, mur = 1) => (2 * PI * f) / cMedium(er, mur);

/** Gl. (6.3), (6.4) und S. 119: κ² = (mπ/a)² + (nπ/b)² */
export const kappa2 = (m: number, n: number, a: number, b: number) => (m * PI / a) ** 2 + (n * PI / b) ** 2;

/** Separationsbedingung Gl. (6.5): k_z² = ω²εµ − (mπ/a)² − (nπ/b)² */
export const kz2 = (f: number, m: number, n: number, a: number, b: number, er = 1) =>
  kFree(f, er) ** 2 - kappa2(m, n, a, b);

/** Reelles k_z (ausbreitungsfähig) aus Gl. (6.5), sonst NaN */
export function kz(f: number, m: number, n: number, a: number, b: number, er = 1) {
  const v = kz2(f, m, n, a, b, er);
  return v > 0 ? Math.sqrt(v) : NaN;
}

/** Grenzwellenlänge Gl. (6.7): λ_G = 1/√((m/2a)² + (n/2b)²) */
export const lambdaG = (m: number, n: number, a: number, b: number) =>
  1 / Math.sqrt((m / (2 * a)) ** 2 + (n / (2 * b)) ** 2);

/** Grenzfrequenz Gl. (6.9): f_G = c0/√(µr εr) · √((m/2a)² + (n/2b)²) */
export const fG = (m: number, n: number, a: number, b: number, er = 1, mur = 1) =>
  cMedium(er, mur) * Math.sqrt((m / (2 * a)) ** 2 + (n / (2 * b)) ** 2);

/** Hohlleiterwellenlänge Gl. (6.8): λ_H = λ/√(1 − (λ/λ_G)²); NaN unterhalb der Grenzfrequenz */
export function lambdaH(lam: number, lamG: number) {
  const r = lam / lamG;
  return r < 1 ? lam / Math.sqrt(1 - r * r) : NaN;
}

/** Phasengeschwindigkeit S. 117, normiert: v_P/c = 1/√(1 − (λ/λ_G)²) = λ_H/λ */
export const vPrel = (lamRatio: number) => (lamRatio < 1 ? 1 / Math.sqrt(1 - lamRatio ** 2) : NaN);

/** Gruppengeschwindigkeit S. 117, normiert: v_G/c = √(1 − (λ/λ_G)²) */
export const vGrel = (lamRatio: number) => (lamRatio < 1 ? Math.sqrt(1 - lamRatio ** 2) : NaN);

export type Mode = { m: number; n: number; fG: number; te: boolean; tm: boolean };

/**
 * All (m, n) up to mMax/nMax, sorted by cut-off Gl. (6.9).
 * TE: m, n ≥ 0, nicht beide 0 (S. 118: „n = 0 möglich“).
 * TM: m ≠ 0 und n ≠ 0 (S. 118: „n = 0 unmöglich, E11 niedrigster Modus“).
 */
export function listModes(a: number, b: number, er = 1, mMax = 4, nMax = 4): Mode[] {
  const out: Mode[] = [];
  for (let m = 0; m <= mMax; m++)
    for (let n = 0; n <= nMax; n++) {
      if (m === 0 && n === 0) continue;
      out.push({ m, n, fG: fG(m, n, a, b, er), te: true, tm: m > 0 && n > 0 });
    }
  return out.sort((p, q) => p.fG - q.fG);
}

/* ------------------------------------------------------------------ 6.1.2 */

/**
 * Transverse field pattern of TE_mn / TM_mn in the cross-section, S. 118.
 * The common factors j·e^{−jk_z z} and the positive constants ωµ/κ², k_z/κ²
 * (TE) resp. k_z/κ², ωε/κ² (TM) are dropped – only the sign and the
 * cos/sin dependence remain. `l` is the longitudinal component (H_z resp. E_z).
 */
export function modePattern(type: "TE" | "TM", m: number, n: number, a: number, b: number, x: number, y: number) {
  const cx = Math.cos((m * PI * x) / a);
  const sx = Math.sin((m * PI * x) / a);
  const cy = Math.cos((n * PI * y) / b);
  const sy = Math.sin((n * PI * y) / b);
  if (type === "TE") {
    // E_x ∝ +(nπ/b) cos sin, E_y ∝ −(mπ/a) sin cos, H_x ∝ +(mπ/a) sin cos, H_y ∝ +(nπ/b) cos sin (korrigiert), H_z = A cos cos
    return { ex: (n / b) * cx * sy, ey: -(m / a) * sx * cy, hx: (m / a) * sx * cy, hy: (n / b) * cx * sy, l: cx * cy };
  }
  // E_x ∝ −(mπ/a) cos sin, E_y ∝ −(nπ/b) sin cos, H_x ∝ +(nπ/b) sin cos, H_y ∝ −(mπ/a) cos sin, E_z = B sin sin
  return { ex: -(m / a) * cx * sy, ey: -(n / b) * sx * cy, hx: (n / b) * sx * cy, hy: -(m / a) * cx * sy, l: sx * sy };
}

/** Feldwellenwiderstand S. 124: Z_TE = η/√(1 − (λ/λ_G)²) */
export const zTE = (eta: number, lamRatio: number) => (lamRatio < 1 ? eta / Math.sqrt(1 - lamRatio ** 2) : NaN);

/** Feldwellenwiderstand S. 124: Z_TM = η·√(1 − (λ/λ_G)²) */
export const zTM = (eta: number, lamRatio: number) => (lamRatio < 1 ? eta * Math.sqrt(1 - lamRatio ** 2) : NaN);

/** Leitungswellenwiderstand der TE10-Welle, Übung 13: Z_L = Z_W · 2b/a */
export const zLineTE10 = (zw: number, a: number, b: number) => (zw * 2 * b) / a;

/** Mediumswellenwiderstand η = √(µ/ε) (Kap. 3), hier µ = µ0 */
export const etaMedium = (er = 1) => ETA0 / Math.sqrt(er);

/* ------------------------------------------------------------------ 6.1.3 */

/**
 * TE10 instantaneous fields Re{F e^{jωt}} from S. 128 (A = 1):
 *   E_y = −j(ωµ/π) aA sin(πx/a) e^{−jk_z z},  H_x = j(k_z/π) aA sin(πx/a) e^{−jk_z z},  H_z = A cos(πx/a) e^{−jk_z z}.
 * Below cut-off Gl. (6.5) gives k_z² < 0; the decaying root k_z = −jα is used (e^{−jk_z z} = e^{−αz}).
 * Returned: ey normalised to ωµa/π, hx and hz in units of A.
 */
export function te10Fields(x: number, z: number, wt: number, a: number, k2: number) {
  const s = Math.sin((PI * x) / a);
  const c = Math.cos((PI * x) / a);
  if (k2 > 0) {
    const beta = Math.sqrt(k2);
    const ph = wt - beta * z;
    // Re{−j e^{jφ}} = sin φ,  Re{j e^{jφ}} = −sin φ
    return { ey: s * Math.sin(ph), hx: -((beta * a) / PI) * s * Math.sin(ph), hz: c * Math.cos(ph) };
  }
  const alpha = Math.sqrt(-k2);
  const d = Math.exp(-alpha * z);
  // H_x = j(−jα)a/π A sin e^{−αz} = (αa/π) A sin e^{−αz}  (reell → in Phase mit H_z)
  return { ey: s * d * Math.sin(wt), hx: ((alpha * a) / PI) * s * d * Math.cos(wt), hz: c * d * Math.cos(wt) };
}

/** Übung 11: Ort des zirkularen H-Drehfelds, x0 = (a/π)·arctan(π/(a k_z)); a − x0 dreht gegensinnig */
export const x0Circular = (a: number, kzVal: number) => (a / PI) * Math.atan(PI / (a * kzVal));

/* ------------------------------------------------------------------ 6.1.4 */

/** Eindringtiefe Gl. (3.21): d = √(2/(ωµσ)) */
export const skinDepth = (f: number, sigma: number, mu = MU0) => Math.sqrt(2 / (2 * PI * f * mu * sigma));

/** Oberflächenwiderstand Gl. (5.11): ℝ_1 = 1/(σ d) – in Kap. 6 als ℝ_M der Metallwände */
export const surfaceResistance = (f: number, sigma: number) => 1 / (sigma * skinDepth(f, sigma));

/**
 * The three wall-loss terms of Gl. (6.12) (−∂P/∂z = A²ℝ_M·[…]):
 * H_x on the broad walls (a/2)(2a/λ_H)², H_z on the broad walls a/2, H_z on the narrow walls b.
 */
export const lossTermsTE10 = (a: number, b: number, lamH: number) => ({
  hxBroad: (a / 2) * ((2 * a) / lamH) ** 2,
  hzBroad: a / 2,
  hzSide: b,
});

/** Dämpfung TE10, Gl. (6.12): α = (π/(ωµ)) ℝ_M (λ_H/(a³b)) ((a/2)(1 + (2a/λ_H)²) + b) in Np/m */
export function alphaTE10(f: number, a: number, b: number, RM: number, er = 1) {
  const lamH = lambdaH(lambdaFree(f, er), 2 * a); // λ_G = 2a (S. 119)
  if (!isFinite(lamH)) return NaN;
  const t = lossTermsTE10(a, b, lamH);
  return (PI / (2 * PI * f * MU0)) * RM * (lamH / (a ** 3 * b)) * (t.hxBroad + t.hzBroad + t.hzSide);
}

/* ------------------------------------------------------------------ 6.2 */

/** Resonanzfrequenz Gl. (6.13): ω_mnp = πv√((m/a)² + (n/b)² + (p/c)²), f = ω/2π */
export const fRes = (m: number, n: number, p: number, a: number, b: number, c: number, er = 1) =>
  (cMedium(er) / 2) * Math.sqrt((m / a) ** 2 + (n / b) ** 2 + (p / c) ** 2);

export type CavityMode = { m: number; n: number; p: number; f: number; te: boolean; tm: boolean };

/** S. 133: TE_mnp – m oder n darf Null sein, p ≠ 0; TM_mnp – m und n ≠ 0, p = 0 erlaubt */
export function listCavityModes(a: number, b: number, c: number, er: number, fMax: number, maxIdx = 5): CavityMode[] {
  const out: CavityMode[] = [];
  for (let m = 0; m <= maxIdx; m++)
    for (let n = 0; n <= maxIdx; n++)
      for (let p = 0; p <= maxIdx; p++) {
        const te = (m > 0 || n > 0) && p > 0;
        const tm = m > 0 && n > 0;
        if (!te && !tm) continue;
        const f = fRes(m, n, p, a, b, c, er);
        if (f <= fMax) out.push({ m, n, p, f, te, tm });
      }
  return out.sort((x, y) => x.f - y.f);
}

/** S. 137: freie Resonanzwellenlänge λ101 = 2ac/√(a² + c²) */
export const lambda101 = (a: number, c: number) => (2 * a * c) / Math.sqrt(a * a + c * c);

/** S. 137: unbelastete Güte des Quaders, Q0 = πη/(2ℝ_M) · b√((a²+c²)³) / (ac(a²+c²) + 2b(a³+c³)) */
export const q0Cuboid = (a: number, b: number, c: number, eta: number, RM: number) =>
  ((PI * eta) / (2 * RM)) * ((b * Math.pow(a * a + c * c, 1.5)) / (a * c * (a * a + c * c) + 2 * b * (a ** 3 + c ** 3)));

/** S. 137: Güte des Würfels a = b = c, Q0 = πη√2/(6ℝ_M) */
export const q0Cube = (eta: number, RM: number) => (PI * eta * Math.SQRT2) / (6 * RM);

/** S. 137 (handschriftlich): Bandbreite B = f0/Q */
export const bandwidth = (f0: number, Q: number) => f0 / Q;

/**
 * TE101 instantaneous fields Re{F e^{jωt}}, S. 137 (A = 1, k_z = π/c):
 *   E_y = −2ωµ(a/π) A sin(πx/a) sin(πz/c),  H_x = 2jk_z(a/π) A sin(πx/a) cos(πz/c),  H_z = −2jA cos(πx/a) sin(πz/c).
 * ey is normalised to 2ωµa/π, hx/hz in units of 2A.
 */
export function te101Fields(x: number, z: number, wt: number, a: number, c: number) {
  const sx = Math.sin((PI * x) / a);
  const cx = Math.cos((PI * x) / a);
  const sz = Math.sin((PI * z) / c);
  const cz = Math.cos((PI * z) / c);
  const kzA = a / c; // k_z a/π with k_z = π/c
  // Re{j e^{jωt}} = −sin ωt,  Re{−j e^{jωt}} = sin ωt
  return { ey: -sx * sz * Math.cos(wt), hx: -kzA * sx * cz * Math.sin(wt), hz: cx * sz * Math.sin(wt) };
}
