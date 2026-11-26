/**
 * Kapitel 9 – Streifenleitungen. Every function implements a formula from the
 * Gesamtfoliensatz 2022/23 (S. 165–181, Nummern handschriftlich auf 9.x korrigiert),
 * Übung 14 („Dimensionierung einer Mikrostreifenleitung") or – where Kapitel 9
 * refers back to it – Kapitel 5. SI units throughout (m, Hz, Ω, S/m).
 *
 * Notation as corrected on S. 168/169: Z_L,0 = Wellenwiderstand der luftgefüllten
 * Leitung, Z_L = Wellenwiderstand mit Dielektrikum. In Gl. (9.2) heißt derselbe
 * Leitungswellenwiderstand Z_W (wie in der Übung: Z_W = 50 Ω).
 */
import { C0, ETA0, MU0 } from "@/lib/constants";

const PI = Math.PI;

/* ------------------------------------------------------------ helpers */

/** Linear interpolation in a sorted table (x ascending), clamped at both ends. */
function interp(x: number, xs: readonly number[], ys: readonly number[]) {
  if (x <= xs[0]) return ys[0];
  const n = xs.length - 1;
  if (x >= xs[n]) return ys[n];
  let i = 0;
  while (xs[i + 1] < x) i++;
  const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
  return ys[i] + t * (ys[i + 1] - ys[i]);
}

/** Monotone cubic (Fritsch–Carlson) interpolation – only used to draw read-off chart data smoothly. */
function interpSmooth(x: number, xs: readonly number[], ys: readonly number[]) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = [d[0]];
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  let i = 0;
  while (xs[i + 1] < x) i++;
  const hh = xs[i + 1] - xs[i];
  const t = (x - xs[i]) / hh;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * hh * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * hh * m[i + 1]
  );
}

/* ------------------------------------------------------------ 9.2 Grundlagen (S. 168) */

/** Näherungslösung S. 168 (luftgefüllte Leitung): Z_L,0 ≈ √(µ0/ε0)·(1/2π)·ln(8h/w + w/4h) */
export const zL0Naeherung = (wh: number) => (ETA0 / (2 * PI)) * Math.log(8 / wh + wh / 4);

/** S. 168: Z_L = Z_L,0 / √ε_eff */
export const zLine = (zL0: number, epsEff: number) => zL0 / Math.sqrt(epsEff);

/** S. 169, Schritt 2: Z_L,0 = Z_L·√ε_eff */
export const zAir = (zL: number, epsEff: number) => zL * Math.sqrt(epsEff);

/** S. 168: λ = λ0 / √ε_eff */
export const lambdaLine = (lambda0: number, epsEff: number) => lambda0 / Math.sqrt(epsEff);

/** Freiraumwellenlänge λ0 = c0/f */
export const lambda0 = (f: number) => C0 / f;

/** S. 168: ε_eff = 1 + q(ε_r − 1), Füllfaktor q zwischen 0,5 (w/h → 0) und 1 (w/h → ∞) */
export const epsEff = (q: number, er: number) => 1 + q * (er - 1);

/** Dieselbe Gleichung nach q aufgelöst: q = (ε_eff − 1)/(ε_r − 1) */
export const qFromEpsEff = (eEff: number, er: number) => (eEff - 1) / (er - 1);

/* ------------------------------------------------------------ Abb. 9.3 (S. 170, Übung Abb. 18) */

/**
 * Nomogramm Abb. 9.3, ABGELESEN (digitalisiert aus Übung Abb. 18 = S. 170, geglättet):
 * w/h (logarithmisch, 20 Punkte je Dekade) → Z_L,0 der luftgefüllten Leitung in Ω und Füllfaktor q.
 * Kontrolle S. 170: Z_L,0 = 102,5 Ω → w/h ≈ 1,5, q ≈ 0,66; w/h = 2 → q ≈ 0,69.
 */
export const NOMO_WH = [
  0.1, 0.1122, 0.1259, 0.1413, 0.1585, 0.1778, 0.1995, 0.2239, 0.2512, 0.2818, 0.3162, 0.3548, 0.3981, 0.4467, 0.5012,
  0.5623, 0.631, 0.7079, 0.7943, 0.8913, 1.0, 1.122, 1.2589, 1.4125, 1.5849, 1.7783, 1.9953, 2.2387, 2.5119, 2.8184,
  3.1623, 3.5481, 3.9811, 4.4668, 5.0119, 5.6234, 6.3096, 7.0795, 7.9433, 8.9125, 10.0,
] as const;
export const NOMO_Z0 = [
  261.1, 254.2, 247.5, 240.8, 234.1, 227.4, 220.7, 214.0, 207.2, 200.4, 193.6, 186.6, 179.7, 172.7, 165.6, 158.6, 151.5,
  144.5, 137.5, 130.5, 123.7, 116.9, 110.2, 103.7, 97.4, 91.2, 85.2, 79.4, 73.8, 68.5, 63.5, 58.7, 54.1, 49.8, 45.7, 41.9,
  38.4, 35.0, 31.8, 28.8, 25.9,
] as const;
export const NOMO_Q = [
  0.546, 0.551, 0.554, 0.558, 0.561, 0.564, 0.567, 0.57, 0.573, 0.576, 0.579, 0.583, 0.587, 0.591, 0.595, 0.6, 0.605, 0.611,
  0.617, 0.624, 0.631, 0.639, 0.647, 0.656, 0.665, 0.675, 0.685, 0.696, 0.707, 0.718, 0.73, 0.742, 0.754, 0.767, 0.779,
  0.792, 0.804, 0.816, 0.827, 0.839, 0.849,
] as const;

const NOMO_LOG = NOMO_WH.map((v) => Math.log10(v));
const Z0_ASC = [...NOMO_Z0].reverse();
const LOG_BY_Z0 = [...NOMO_LOG].reverse();

/** Bereich des Nomogramms */
export const WH_MIN = 0.1;
export const WH_MAX = 10;
export const Z0_MIN = NOMO_Z0[NOMO_Z0.length - 1];
export const Z0_MAX = NOMO_Z0[0];

/** Abb. 9.3 (abgelesen): Z_L,0 der luftgefüllten Leitung als Funktion von w/h */
export const z0Nomo = (wh: number) => interp(Math.log10(wh), NOMO_LOG, NOMO_Z0);

/** Abb. 9.3 (abgelesen): Füllfaktor q als Funktion von w/h */
export const qNomo = (wh: number) => interp(Math.log10(wh), NOMO_LOG, NOMO_Q);

/** Abb. 9.3 rückwärts gelesen (S. 169, Schritt 3): w/h zu gegebenem Z_L,0 */
export const whFromZ0 = (z0: number) => 10 ** interp(z0, Z0_ASC, LOG_BY_Z0);

/** Analyse mit Abb. 9.3 + S. 168: Z_L = Z_L,0(w/h)/√(1 + q(w/h)(ε_r − 1)) */
export const zLAnalyse = (wh: number, er: number) => zLine(z0Nomo(wh), epsEff(qNomo(wh), er));

/* ------------------------------------------------------------ 9.3 Synthese (S. 169) */

export type SynthStep = {
  /** ε_eff, mit dem dieser Durchlauf startet (1. Durchlauf: ε_eff = ε_r) */
  epsIn: number;
  /** Schritt 2: Z_L,0 = Z_L √ε_eff */
  z0: number;
  /** Schritt 3: w/h aus Abb. 9.3 */
  wh: number;
  /** Schritt 4: q aus Abb. 9.3 */
  q: number;
  /** Schritt 5: ε_eff = 1 + q(ε_r − 1) */
  epsOut: number;
  /** Z_L,0 lag außerhalb des Nomogramms (w/h am Rand abgeschnitten) */
  clipped: boolean;
};

/** Iterative graphische Methode S. 169 (Schritte 1–6), bis sich w/h um weniger als 0,5 % ändert. */
export function synthesize(zL: number, er: number, maxIter = 6): SynthStep[] {
  const steps: SynthStep[] = [];
  let e = er; // Schritt 1
  for (let k = 0; k < maxIter; k++) {
    const z0 = zAir(zL, e); // Schritt 2
    const wh = whFromZ0(z0); // Schritt 3
    const q = qNomo(wh); // Schritt 4
    const eOut = epsEff(q, er); // Schritt 5
    steps.push({ epsIn: e, z0, wh, q, epsOut: eOut, clipped: z0 > Z0_MAX || z0 < Z0_MIN });
    const prev = steps.length > 1 ? steps[steps.length - 2].wh : NaN;
    if (Math.abs(wh - prev) / wh < 0.005) break;
    e = eOut; // Schritt 6: gehe zu 2
  }
  return steps;
}

/* ------------------------------------------------------------ 9.4 Dispersion (S. 175) */

/**
 * S. 175, ABGELESEN: gemessene/gefittete ε_eff(f) dreier Leitungen auf h = 0,65 mm,
 * Kurven „1" (ε_r = 10,1). A: nominal 31 Ω, B: 51 Ω, C: 71 Ω.
 */
export const DISP_ER = 10.1;
export const DISP_H = 0.65e-3;
export const DISP_F_GHZ = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18] as const;
export const DISP_LINES = {
  A: { z: 31, eps: [7.31, 7.35, 7.42, 7.52, 7.645, 7.775, 7.9, 8.02, 8.135, 8.22] },
  B: { z: 51, eps: [6.7, 6.72, 6.765, 6.83, 6.91, 7.0, 7.11, 7.2, 7.295, 7.375] },
  C: { z: 71, eps: [6.39, 6.4, 6.425, 6.47, 6.53, 6.6, 6.685, 6.755, 6.83, 6.88] },
} as const;
export type DispLine = keyof typeof DISP_LINES;

/** ε_eff(f) aus S. 175 (abgelesen, glatt interpoliert), f in GHz */
export const epsEffDisp = (line: DispLine, fGHz: number) => interpSmooth(fGHz, DISP_F_GHZ, DISP_LINES[line].eps);

/* ------------------------------------------------------------ 9.5 Obere Grenzfrequenzen (S. 176) */

/** Gl. (9.1): f_c,TEM = c/(4h√(ε_r − 1))  (Oberflächenwelle ⇒ Abstrahlung) */
export const fcTEM = (h: number, er: number) => C0 / (4 * h * Math.sqrt(er - 1));

/** S. 176: h_max = λ0/(4√(ε_r − 1)) */
export const hMax = (lam0: number, er: number) => lam0 / (4 * Math.sqrt(er - 1));

/** S. 176: f_c,QTEM = c/((2w + 0,8h)√ε_r)  („Quasi-TEM-Modus") */
export const fcQTEM = (w: number, h: number, er: number) => C0 / ((2 * w + 0.8 * h) * Math.sqrt(er));

/* ------------------------------------------------------------ 9.6 Verluste (S. 176–179) */

/** Power Loss Method S. 176: P(z) = P0 e^{−2αz}, α = α_L + α_D */
export const powerAt = (p0: number, alpha: number, z: number) => p0 * Math.exp(-2 * alpha * z);

/** S. 177: ℝ = √(ωµ/2σ) */
export const surfaceR = (f: number, sigma: number, mu = MU0) => Math.sqrt((2 * PI * f * mu) / (2 * sigma));

/** Gl. (9.2): α_L = √(ωµ/2σ) · 1/(Z_W w) */
export const alphaL = (f: number, sigma: number, zW: number, w: number, mu = MU0) => surfaceR(f, sigma, mu) / (zW * w);

/** Eindringtiefe, Kap. 5 S. 57 (Erinnerung): d₁ = √(2/(ωµ0σ1)) */
export const skinDepth = (f: number, sigma: number) => Math.sqrt(2 / (2 * PI * f * MU0 * sigma));

/** Rauhtiefe Δ (RMS), S. 179 („ohne Beweis"): α'_L = α_L(1 + (2/π)·arctan(1,4·Δ/d₁)) */
export const roughFactor = (delta: number, d1: number) => 1 + (2 / PI) * Math.atan((1.4 * delta) / d1);

/** S. 179 (w ≫ h nicht erfüllt): α_D = (π/λ)·tan δ·(ε_r/ε_eff)·(ε_eff − 1)/(ε_r − 1), λ = λ0/√ε_eff */
export function alphaD(f: number, tanD: number, er: number, eEff: number) {
  const lam = lambdaLine(lambda0(f), eEff);
  return (PI / lam) * tanD * (er / eEff) * ((eEff - 1) / (er - 1));
}

/** Übung 14: f = 1680 MHz, h = 1,6 mm, σ_Cu = 5,7·10⁷ S/m, ε_r = 4,325, tan δ = 0,0175 → w = 3,2 mm, ε_eff,3 = 3,33 */
export const UE14 = { f: 1.68e9, h: 1.6e-3, sigma: 5.7e7, er: 4.325, tanD: 0.0175, zW: 50, w: 3.2e-3, epsEff: 3.33, len: 0.3 };
