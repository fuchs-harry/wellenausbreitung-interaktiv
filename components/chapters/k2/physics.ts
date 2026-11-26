/**
 * Kapitel 2 – Grundgleichungen.
 * Alle physikalischen Formeln dieses Kapitels, jeweils mit der Gleichungsnummer bzw. Folie.
 * Quelle: Folien Kapitel 2, WS 2026/27 ("Folie N" = Seite N im PDF der Kapitel-2-Folien).
 *
 * Notation wie im Skriptum: Phasoren E, H (komplex), Zeitfunktionen E(t) = Re{E e^{jωt}},
 * Stromdichte S, Poyntingvektor P(t), komplexer Poyntingvektor T, komplexe DK δ,
 * Verlustwinkel θ.
 */
import { type C, c, conj, exp, mul, scale, sqrtDecaying, instant, abs } from "@/lib/complex";
import { EPS0, MU0, SIGMA } from "@/lib/constants";
import { TAU } from "@/lib/math";

export { EPS0, MU0 };

/* ------------------------------------------------------------------ 2.2.2 Effektive Ladungsfreiheit */

/** Folie 7 (handschriftlich): Leitfähigkeiten bei 300 K in S/m, Reihenfolge 1–4 wie auf der Folie. */
export const METALS = [
  { key: "Ag", name: "Silber", sigma: SIGMA.Ag },
  { key: "Cu", name: "Kupfer", sigma: SIGMA.Cu },
  { key: "Au", name: "Gold", sigma: SIGMA.Au },
  { key: "Al", name: "Aluminium", sigma: SIGMA.Al },
] as const;

// Gl. (2.6) + (2.16), Folie 6: ∂ρ/∂t + (σ/ε)·ρ = 0  mit Lösungsansatz  ρ(r,t) = ρ0(r)·e^{−(σ/ε)·t}
/** ρ(t)/ρ0 */
export const chargeRatio = (t: number, sigma: number, eps: number) => Math.exp((-sigma / eps) * t);

// Folie 6: dielektrische Relaxationszeit τ_D = ε/σ
export const relaxationTime = (eps: number, sigma: number) => eps / sigma;

/* ------------------------------------------------------------------ 2.2.3 Komplexe Schreibweise */

// Folie 8: E(r,t) = Re{E(r) e^{jωt}} = ½·(E e^{jωt} + E* e^{−jωt})
/** Momentanwert eines Phasors A bei der Phase ωt. */
export const instantaneous = (A: C, wt: number) => instant(A, wt);

// Folie 8: δ = ε + σ/(jω) = ε − jσ/ω   (allgemein δ = ε' − jε'')
export const complexPermittivity = (eps: number, sigma: number, omega: number): C => c(eps, -sigma / omega);

// Folie 8: Verlustwinkel  tan θ = ε''/ε'  oder  tan θ = σ/(ωε)
export const lossTangent = (eps: number, sigma: number, omega: number) => sigma / (omega * eps);

// Folie 8 (Beispiel): ∇×H = S + jωD = σE + jωεE = jωδE
/** Stromdichte-Zeiger für einen gegebenen Feldzeiger E: Leitungs-, Verschiebungs- und Gesamtstromdichte. */
export function currentDensities(E: C, eps: number, sigma: number, omega: number) {
  const conduction = scale(E, sigma); // S = σE, Gl. (2.16)
  const displacement = mul(c(0, omega * eps), E); // jωD = jωεE
  const total = mul(mul(c(0, omega), complexPermittivity(eps, sigma, omega)), E); // jωδE
  return { conduction, displacement, total };
}

/* ------------------------------------------------------------------ 2.3.2 Zeitmittel, komplexer Poyntingvektor */

// Folie 11: "Zeitliche Mittelung über eine Periode" — hier numerisch als Mittelwert über ωt ∈ [0, 2π)
export function periodAverage(f: (wt: number) => number, n = 360) {
  let s = 0;
  for (let i = 0; i < n; i++) s += f((TAU * i) / n);
  return s / n;
}

// Gl. (2.28): T = ½ E × H* = T_w + jT_b.  Für E = e_x E_x, H = e_y H_y bleibt nur die z-Komponente: T_z = ½ E_x H_y*
export const complexPoyntingZ = (Ex: C, Hy: C): C => scale(mul(Ex, conj(Hy)), 0.5);

/* ------------------------------------------------------------------ 2.5 Wellengleichung, Separationsansatz */

// Gl. (2.35): k = ω √(μδ).  Zweig mit Im k ≤ 0, d. h. k = β − jα mit α ≥ 0
// (Folie 24: jk_z = α + jβ ⇒ k_z = β − jα; e^{−jk_z z} = e^{−αz} e^{−jβz} klingt in +z ab)
export const waveNumber = (omega: number, mu: number, delta: C): C => sqrtDecaying(scale(delta, omega * omega * mu));

// Gl. (2.38) mit k_x = k_y = 0: Ψ̃ = e^{−jk_z z}, k_z = k (Gl. 2.37)
export const expMinusJkz = (k: C, z: number): C => exp(mul(c(0, -z), k));

// Gl. (2.43) mit E_z = 0 und ∂/∂z = −jk (Folie 26):  −jk·E_x = −jωμ·H_y  ⇒  H_y = k·E_x/(ωμ)
export const hyFromEx = (Ex: C, k: C, omega: number, mu: number): C => mul(scale(k, 1 / (omega * mu)), Ex);

/* ------------------------------------------------------------------ 2.3.1 Energiebilanz (Testfeld aus 2.5) */

export type Medium = { eps: number; mu: number; sigma: number; omega: number };

export type Balance = {
  /** −∂/∂t ∫(w_e + w_m) dV — Abnahme der elektromagnetischen Energie */
  decrease: number;
  /** ∮ P(t)·dF — Abstrahlung (Fluss nach außen) */
  flux: number;
  /** ∫ p_v(t) dV — Dissipation */
  dissipation: number;
};

/**
 * Energiebilanz Gl. (2.27) für das Volumen z1 ≤ z ≤ z2 mit 1 m² Querschnitt (Werte in W/m²),
 * Feld E = e_x E0 e^{−jkz}, H = e_y H_y (Gl. 2.35, 2.38, 2.43).
 *   Momentanwerte:      E(t) = Re{E e^{jωt}},  ∂E(t)/∂t = Re{jω E e^{jωt}}          (Folie 8)
 *   Poyntingvektor:     P_z(t) = E_x(t)·H_y(t)                                      Gl. (2.21)
 *   Energiedichten:     w_e = ε/2·E², w_m = μ/2·H², ∂/∂t E² = 2E·∂E/∂t (Folie 9)     Gl. (2.23), (2.24)
 *   Dissipation:        p_v = σ·E²                                                  Gl. (2.25)
 *   Hüllfläche:         ∮P·dF = P_z(z2) − P_z(z1) (Normalen ±z)                      Gl. (2.26)
 */
export function slabBalance(m: Medium, E0: C, z1: number, z2: number, wt: number, n = 160): Balance {
  const k = waveNumber(m.omega, m.mu, complexPermittivity(m.eps, m.sigma, m.omega));
  const ejwt = c(Math.cos(wt), Math.sin(wt));
  const fields = (z: number) => {
    const Ex = mul(E0, expMinusJkz(k, z));
    const Hy = hyFromEx(Ex, k, m.omega, m.mu);
    const a = mul(Ex, ejwt);
    const b = mul(Hy, ejwt);
    return {
      e: a.re,
      h: b.re,
      // ∂/∂t Re{A e^{jωt}} = Re{jω A e^{jωt}} = −ω·Im{A e^{jωt}}
      de: -m.omega * a.im,
      dh: -m.omega * b.im,
    };
  };
  // Simpson-Regel (n gerade)
  const N = n % 2 === 0 ? n : n + 1;
  const dz = (z2 - z1) / N;
  let dW = 0;
  let pv = 0;
  for (let i = 0; i <= N; i++) {
    const f = fields(z1 + i * dz);
    const wgt = i === 0 || i === N ? 1 : i % 2 === 1 ? 4 : 2;
    dW += wgt * (m.eps * f.e * f.de + m.mu * f.h * f.dh); // ∂/∂t (w_e + w_m)
    pv += wgt * m.sigma * f.e * f.e; // p_v
  }
  dW *= dz / 3;
  pv *= dz / 3;
  const f1 = fields(z1);
  const f2 = fields(z2);
  return { decrease: -dW, flux: f2.e * f2.h - f1.e * f1.h, dissipation: pv };
}

/* ------------------------------------------------------------------ 2.5.2 Tabelle h(k_z z), Folie 24 */

export type HKind = "expm" | "expp" | "sin" | "cos";

/**
 * Folie 24 (Tabelle), Spalte "Darstellung für verschiedene Werte von k_z", Zeile "k_z komplex",
 * mit k_z = β − jα (reell: α = 0, imaginär: β = 0 sind Sonderfälle):
 *   e^{−jk_z z} = e^{−αz} e^{−jβz}
 *   e^{+jk_z z} = e^{+αz} e^{+jβz}
 *   sin(k_z z)  = sin(βz) cosh(αz) − j cos(βz) sinh(αz)
 *   cos(k_z z)  = cos(βz) cosh(αz) + j sin(βz) sinh(αz)
 */
export function hValue(kind: HKind, beta: number, alpha: number, z: number): C {
  const bz = beta * z;
  const az = alpha * z;
  switch (kind) {
    case "expm":
      return scale(c(Math.cos(bz), -Math.sin(bz)), Math.exp(-az));
    case "expp":
      return scale(c(Math.cos(bz), Math.sin(bz)), Math.exp(az));
    case "sin":
      return c(Math.sin(bz) * Math.cosh(az), -Math.cos(bz) * Math.sinh(az));
    case "cos":
      return c(Math.cos(bz) * Math.cosh(az), Math.sin(bz) * Math.sinh(az));
  }
}

/** |h(k_z z)| — zeitunabhängige Hüllkurve von Re{h e^{jωt}} */
export const hEnvelope = (kind: HKind, beta: number, alpha: number, z: number) => abs(hValue(kind, beta, alpha, z));

/* ------------------------------------------------------------------ 2.5.2 Separationsbedingung */

// Gl. (2.37): k_x² + k_y² + k_z² = k² = ω²μδ  ⇒  k_z² = k² − k_x² − k_y².
// Verlustfrei (δ = ε, k reell): k_z reell oder rein imaginär; imaginär mit k_z = −jα (Folie 24: abklingend in +z).
export function kzFromSeparation(k: number, kx: number, ky = 0): C {
  const s = k * k - kx * kx - ky * ky;
  return s >= 0 ? c(Math.sqrt(s), 0) : c(0, -Math.sqrt(-s));
}

// Gl. (2.38): Ψ̃(x,y,z) = e^{−jk_x x} e^{−jk_y y} e^{−jk_z z}
export function psiTilde(kx: number, ky: number, kz: C, x: number, y: number, z: number): C {
  const phase = c(0, -(kx * x + ky * y));
  return exp({ re: phase.re + kz.im * z, im: phase.im - kz.re * z });
}

/* ------------------------------------------------------------------ 2.4 Randbedingungen */

/**
 * Grenzfläche zwischen zwei Dielektrika, Normale n zeigt von Medium 2 in Medium 1 (Folie 14/15).
 *   Gl. (2.29): E_t1 = E_t2
 *   Gl. (2.31): D_n1 − D_n2 = ρ_S  →  ε1 E_n1 − ε2 E_n2 = ρ_S
 */
export function electricBoundary(Et1: number, En1: number, eps1: number, eps2: number, rhoS: number) {
  return { Et2: Et1, En2: (eps1 * En1 - rhoS) / eps2 };
}

/**
 *   Gl. (2.30): H_t1 = H_t2   (Dielektrikum: Flächenstromdichte K = 0, Folie 13)
 *   Gl. (2.32): B_n1 = B_n2  →  μ1 H_n1 = μ2 H_n2
 */
export function magneticBoundary(Ht1: number, Hn1: number, mu1: number, mu2: number) {
  return { Ht2: Ht1, Hn2: (mu1 * Hn1) / mu2 };
}
