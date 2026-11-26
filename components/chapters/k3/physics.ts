/**
 * Kapitel 3 – Die homogene ebene Welle (HEW).
 * Every function names the Skriptum equation (or slide page "S. xx" = handwritten page number
 * of the WS 2026/27 deck) it implements. Notation: e^{jωt}, waves e^{-jkz}, η = Wellenwiderstand.
 */
import { C0, EPS0, MU0 } from "@/lib/constants";
import { TAU, db20 } from "@/lib/math";

/* ================================================================ 3.1 HEW im idealen Dielektrikum */

/** Gl. (3.11): v = 1/√(εµ) = 1/(√(ε0µ0)·√(εr µr)) = c0/√(εr µr) */
export function phaseVelocity(er: number, mur = 1): number {
  return C0 / Math.sqrt(er * mur);
}

/** S. 23: Feldwellenwiderstand der HEW bzw. Wellenwiderstand des Mediums η = √(µ/ε); Vakuum η0 ≈ 120π Ω ≈ 377 Ω */
export function waveImpedance(er: number, mur = 1): number {
  return Math.sqrt((MU0 * mur) / (EPS0 * er));
}

/** Gl. (3.14): Wellenzahl k = ω/v = ω√(µε) */
export function waveNumber(f: number, er: number, mur = 1): number {
  return (TAU * f) / phaseVelocity(er, mur);
}

/** Gl. (3.14): Wellenlänge λ = 2π/k = 2π/(ω√(εµ)) = v/f */
export function wavelength(f: number, er: number, mur = 1): number {
  return phaseVelocity(er, mur) / f;
}

/** Gl. (3.10): e_x(z,t) = c1 f1(z − vt) + c2 f2(z + vt) = e_x⁺(z,t) + e_x⁻(z,t) */
export function dAlembert(
  f1: (u: number) => number,
  f2: (u: number) => number,
  c1: number,
  c2: number,
  v: number,
  z: number,
  t: number,
) {
  const plus = c1 * f1(z - v * t);
  const minus = c2 * f2(z + v * t);
  return { plus, minus, sum: plus + minus };
}

/**
 * Gl. (3.13): e_x(z,t) = Re{E_x(z) e^{jωt}} = E0 cos(ωt − kz)  (vorlaufend, Nullphase 0).
 * dir = −1: rücklaufende Sinuswelle, Gl. (3.10) mit f2(z + vt): E0 cos(ωt + kz).
 */
export function harmonic(E0: number, wt: number, kz: number, dir: 1 | -1 = 1): number {
  return E0 * Math.cos(wt - dir * kz);
}

/**
 * H aus E (S. 23, Gl. (3.12), S. 24):
 *   vorlaufend:  h_y⁺ = e_x⁺/η,   h_x⁺ = −e_y⁺/η            (Gl. 3.12)
 *   rücklaufend: e_x⁻/h_y⁻ = −e_y⁻/h_x⁻ = −η  ⇒  h_y⁻ = −e_x⁻/η, h_x⁻ = +e_y⁻/η   (S. 24, "Vorzeichen!")
 */
export function hFromE(ex: number, ey: number, eta: number, dir: 1 | -1) {
  return { hx: (-dir * ey) / eta, hy: (dir * ex) / eta };
}

/** S. 25: w_e(t) = ε/2 (e_x² + e_y²) */
export function energyDensityE(eps: number, ex: number, ey = 0): number {
  return (eps / 2) * (ex * ex + ey * ey);
}

/** S. 25: w_m(t) = µ/2 (h_x² + h_y²) */
export function energyDensityM(mu: number, hx: number, hy: number): number {
  return (mu / 2) * (hx * hx + hy * hy);
}

/** S. 25: Poyntingscher Vektor P = E × H, z-Komponente p_z = e_x h_y − e_y h_x (p_x = p_y ≡ 0) */
export function poyntingZ(ex: number, ey: number, hx: number, hy: number): number {
  return ex * hy - ey * hx;
}

/** S. 25: zeitlicher Mittelwert P̄ = 1/(2η) (E_x0² + E_y0²) — E_i0 Amplituden der sinusförmigen Größen */
export function meanPoynting(Ex0: number, Ey0: number, eta: number): number {
  return (Ex0 * Ex0 + Ey0 * Ey0) / (2 * eta);
}

/* ================================================================ 3.2 Polarisation */

/**
 * S. 28: Momentanwerte e_x(z,t) = E1 cos(ωt − kz), e_y(z,t) = E2 cos(ωt − kz + ψ).
 * `phase` = ωt − kz. Konstanter Ort z = 0: Parameterdarstellung einer Ellipse.
 */
export function polarizedField(E1: number, E2: number, psi: number, phase: number): [number, number] {
  return [E1 * Math.cos(phase), E2 * Math.cos(phase + psi)];
}

/**
 * Elliptizität a/b, Neigungswinkel θ und Drehsinn (S. 28, S. 30) — rein geometrisch durch Abtasten
 * der Parameterdarstellung über eine Periode (kein geschlossener Ausdruck im Skriptum).
 *   a = größter, b = kleinster Betrag von e(t);  θ = Winkel der großen Halbachse gegen die x-Achse.
 *   sense = +1: Drehung von x nach y bei wachsendem t, d. h. in Ausbreitungsrichtung (+z) gesehen
 *   im Uhrzeigersinn = rechts (Definition S. 30); −1 = links; 0 = linear.
 */
export function ellipseGeometry(E1: number, E2: number, psi: number, N = 1440) {
  let a = 0;
  let b = Infinity;
  let thA = 0;
  let cross = 0;
  let [px, py] = polarizedField(E1, E2, psi, 0);
  for (let i = 1; i <= N; i++) {
    const [x, y] = polarizedField(E1, E2, psi, (TAU * i) / N);
    const r = Math.hypot(x, y);
    if (r > a) {
      a = r;
      thA = Math.atan2(y, x);
    }
    if (r < b) b = r;
    cross += px * y - py * x;
    px = x;
    py = y;
  }
  let theta = thA;
  if (theta > Math.PI / 2) theta -= Math.PI;
  if (theta <= -Math.PI / 2) theta += Math.PI;
  const scale = Math.max(1e-12, E1 * E2);
  const sense = cross > 1e-6 * scale * N ? 1 : cross < -1e-6 * scale * N ? -1 : 0;
  if (b < 1e-9 * Math.max(a, 1e-12)) b = 0;
  return { a, b, theta, sense: sense as 1 | 0 | -1 };
}

/** S. 28 / Abb. 3.4: Elliptizität in dB = 20 log(a/b)  (zirkular: 0 dB) */
export function ellipticityDb(a: number, b: number): number {
  return b <= 0 ? Infinity : db20(a / b);
}

/* ================================================================ 3.3 TEM-Welle auf der Parallelplattenleitung */

/** Gl. (3.15): P = |E_y0|²/(2η) · w d  (Rechnung laut Feldtheorie, Poyntingscher Satz) */
export function powerFieldTheory(Ey0: number, w: number, d: number, eta: number): number {
  return ((Ey0 * Ey0) / (2 * eta)) * w * d;
}

/** S. 35: U = ∫_{−d}^{0} E_y dy = E_y0 d */
export function plateVoltage(Ey0: number, d: number): number {
  return Ey0 * d;
}

/** Gl. (3.16): P = |U|²/(2 Z_PV)  (Rechnung laut Leitungstheorie, |U| Spitzenwert) */
export function powerLineTheory(U: number, Zpv: number): number {
  return (U * U) / (2 * Zpv);
}

/** S. 35: Leitungswellenwiderstand der Parallelplattenleitung Z_PV = η d/w  (Medium η, Geometrie d/w) */
export function zParallelPlate(eta: number, d: number, w: number): number {
  return (eta * d) / w;
}

/* ================================================================ 3.4 HEW in verlustbehafteten Medien */

/** S. 36: δ = ε − jσ/ω = ε(1 − js),  s = 1/Q = tan θ = σ/(εω) */
export function lossFactor(sigma: number, f: number, er: number): number {
  return sigma / (TAU * f * EPS0 * er);
}

/** S. 37: k_E = ω√(µε), η_E = √(µ/ε)  (Werte für σ = 0) */
export function kE(f: number, er: number, mur = 1): number {
  return waveNumber(f, er, mur);
}

/** √(1+s²) ± 1; die Differenz in der algebraisch identischen Form s²/(√(1+s²)+1) (numerisch stabil für s → 0) */
function roots(s: number) {
  const r = Math.sqrt(1 + s * s);
  return { plus: r + 1, minus: (s * s) / (r + 1), onePlusS2: 1 + s * s };
}

/** Gl. (3.21): η = R + jX mit R = η_E √((√(1+s²)+1)/(2(1+s²))),  X = η_E √((√(1+s²)−1)/(2(1+s²)))  [aus Gl. (3.19) η = η_E/√(1−js)] */
export function lossyEta(s: number, etaE: number) {
  const q = roots(s);
  return {
    R: etaE * Math.sqrt(q.plus / (2 * q.onePlusS2)),
    X: etaE * Math.sqrt(q.minus / (2 * q.onePlusS2)),
  };
}

/** Gl. (3.22): α = k_E √((√(1+s²)−1)/2),  β = k_E √((√(1+s²)+1)/2)  [aus Gl. (3.20) jk_z = jk_E√(1−js) = γ = α + jβ] */
export function lossyGamma(s: number, kEval: number) {
  const q = roots(s);
  return { alpha: kEval * Math.sqrt(q.minus / 2), beta: kEval * Math.sqrt(q.plus / 2) };
}

/** S. 38, Quasidielektrikum (s ≪ 1): η ≈ η_E(1 + j s/2),  γ = jk_z ≈ k_E(s/2 + j)  — normiert auf η_E bzw. k_E */
export function quasiDielectric(s: number) {
  return { R: 1, X: s / 2, alpha: s / 2, beta: 1 };
}

/** S. 38, Quasileiter (s ≫ 1): η ≈ η_E (1 + j)/√(2s),  γ = jk_z ≈ k_E √(s/2)(1 + j)  — normiert auf η_E bzw. k_E */
export function quasiConductor(s: number) {
  const r = 1 / Math.sqrt(2 * s);
  const g = Math.sqrt(s / 2);
  return { R: r, X: r, alpha: g, beta: g };
}

/** S. 38 (gedruckt als (3.21)): Eindringtiefe in den Quasileiter d = 1/α ≈ (1/k_E)√(2/s) = √(2/(ωµσ)) */
export function skinDepthApprox(f: number, sigma: number, mur = 1): number {
  return Math.sqrt(2 / (TAU * f * MU0 * mur * sigma));
}

/** Neper → dB (Einheitenumrechnung): α in dB/m = 20·log10(e)·α */
export const NP_TO_DB = db20(Math.E);

/**
 * Gl. (3.33), (3.34): |e^{−γz}| = e^{−αz}, arg(e^{−γz}) = −βz, mit γ = jk_z = α + jβ.
 * Momentanwert (Übung 1.2, Abb. 4): Re{E e^{−γz} e^{jωt}} = E e^{−αz} cos(ωt − βz).
 */
export function dampedWave(E: number, alpha: number, beta: number, z: number, wt: number): number {
  return E * Math.exp(-alpha * z) * Math.cos(wt - beta * z);
}

/**
 * Übung 6 (Stehende Welle im verlustbehafteten Medium): metallische Wand bei z0,
 *   E_i(z) = E e^{−jk_z z},  E_r(z) = A e^{+jk_z(z−z0)},  A = −E e^{−jk_z z0}
 *   E_ges(z) = E (e^{−jk_z z} − e^{+jk_z(z−2z0)}),   jk_z = α + jβ.
 * Liefert Real-/Imaginärteile der Phasoren; Momentanwert = Re{E e^{jωt}}.
 */
export function standingWaveLossy(E: number, alpha: number, beta: number, z: number, z0: number) {
  // e^{−jk_z z} = e^{−(α + jβ) z}
  const mi = E * Math.exp(-alpha * z);
  const inc = { re: mi * Math.cos(-beta * z), im: mi * Math.sin(-beta * z) };
  // −E e^{+jk_z (z − 2 z0)} = −E e^{(α + jβ)(z − 2 z0)}
  const u = z - 2 * z0;
  const mr = -E * Math.exp(alpha * u);
  const ref = { re: mr * Math.cos(beta * u), im: mr * Math.sin(beta * u) };
  return { inc, ref, tot: { re: inc.re + ref.re, im: inc.im + ref.im } };
}

/* ================================================================ frei gewählte Beispielformen (keine Skriptum-Formeln) */

/**
 * Beliebige, zweimal stetig differenzierbare Pulsformen für f1, f2 in Gl. (3.10) (S. 22: "f1, f2 zweimal stetig
 * differenzierbar"). Nur zur Darstellung — die Form ist frei wählbar.
 */
export const PULSES = {
  glocke: (u: number) => Math.exp(-((u / 0.32) ** 2)),
  asym: (u: number) => Math.exp(-(((u - 0.18) / 0.16) ** 2)) - 0.5 * Math.exp(-(((u + 0.28) / 0.26) ** 2)),
  zug: (u: number) => Math.cos((TAU * u) / 0.42) * Math.exp(-((u / 0.55) ** 4)),
} as const;
export type PulseKind = keyof typeof PULSES;
