/**
 * Kapitel 7 – Koaxialleitungen.
 * Alle Formeln aus dem Gesamtfoliensatz 2022/23, S. 139–158 (Gl. 7.2 … 7.28).
 * Jede Funktion nennt die Gleichung (bzw. Folie), die sie umsetzt.
 *
 * Konventionen wie im Skriptum:
 *   – Zeitabhängigkeit e^{jωt}, Wellen e^{∓jk_z z} (Gl. 7.3), jk_z = γ = α + jβ (S. 151)
 *   – x = r_a / r_i  (Querschnittsverhältnis, Abb. 7.4)
 *   – ε = ε0·εr, µ = µ0 (Dielektrikum „εr, µ0“ wie in den Prüfungsbeispielen)
 *   – Reflexionsfaktoren ρ_A, ρ_G (Gl. 7.25, 7.26), Laufzeit τ von z = 0 bis z = l
 */

import { C, c, div, mul } from "@/lib/complex";
import { EPS0, MU0 } from "@/lib/constants";

const TWO_PI = 2 * Math.PI;

/* ------------------------------------------------------------------ helpers */

/**
 * Numerisch stabile Hauptwurzel (Re ≥ 0). Nötig für γ² ≈ −ω²L′C′ (fast negativ reell),
 * wo die naive Formel durch Auslöschung den kleinen Realteil α verliert.
 */
export function csqrt(z: C): C {
  const r = Math.hypot(z.re, z.im);
  if (r === 0) return c(0, 0);
  if (z.re >= 0) {
    const re = Math.sqrt((r + z.re) / 2);
    return c(re, z.im / (2 * re));
  }
  const im = (z.im < 0 ? -1 : 1) * Math.sqrt((r - z.re) / 2);
  return c(z.im / (2 * im), im);
}

/** Einheitenumrechnung Np → dB (Feldgröße: 20·log10 e). */
export const npToDb = (alphaNp: number) => 20 * Math.log10(Math.E) * alphaNp;

/** Numerische Suche des Minimums einer unimodalen Funktion (Goldener Schnitt). */
export function argMin(f: (x: number) => number, a: number, b: number, iters = 80): number {
  const g = (Math.sqrt(5) - 1) / 2;
  let x1 = b - g * (b - a);
  let x2 = a + g * (b - a);
  let f1 = f(x1);
  let f2 = f(x2);
  for (let i = 0; i < iters; i++) {
    if (f1 < f2) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - g * (b - a);
      f1 = f(x1);
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + g * (b - a);
      f2 = f(x2);
    }
  }
  return (a + b) / 2;
}

/* ------------------------------------------------------------------ 7.2.3 / 7.2.4 Beläge */

// Gl. (7.10): L′ = µ/(2π) · ln(r_a/r_i)
export function inductancePerLength(x: number, mu = MU0): number {
  return (mu / TWO_PI) * Math.log(x);
}

// Gl. (7.11): C′ = 2πε / ln(r_a/r_i)
export function capacitancePerLength(x: number, epsR: number): number {
  return (TWO_PI * EPS0 * epsR) / Math.log(x);
}

// Gl. (7.12): η = √(µ/ε)
export function eta(epsR: number, mu = MU0): number {
  return Math.sqrt(mu / (EPS0 * epsR));
}

// Gl. (7.12): Z_L,verlustlos = η/(2π) · ln(r_a/r_i)
export function zLossless(x: number, epsR: number): number {
  return (eta(epsR) / TWO_PI) * Math.log(x);
}

// Gl. (7.12) nach r_a/r_i aufgelöst: r_a/r_i = exp(2π Z_L / η)  (Dimensionierung, z. B. BSP 12/13)
export function ratioForZ(zl: number, epsR: number): number {
  return Math.exp((TWO_PI * zl) / eta(epsR));
}

// Gl. (7.11) nach εr aufgelöst: εr = C′ · ln(r_a/r_i) / (2π ε0)  (Datenblatt-Check mit S. 140/141)
export function epsRFromC(cPrime: number, x: number): number {
  return (cPrime * Math.log(x)) / (TWO_PI * EPS0);
}

// Gl. (7.8), verlustlos: v ≈ 1/√(L′C′)
export function vLossless(lPrime: number, cPrime: number): number {
  return 1 / Math.sqrt(lPrime * cPrime);
}

/* ------------------------------------------------------------------ 7.2.1 Feldbild */

// Folie S. 149: E = τ/(2πε) · e_r / r  (Linienladung τ), mit τ = C′U (Folie S. 153, 7.3.2)
export function eFieldR(r: number, U: number, x: number, epsR: number): number {
  const tau = capacitancePerLength(x, epsR) * U;
  return tau / (TWO_PI * EPS0 * epsR * r);
}

// Folie S. 148: H_φ = I / (2πr)
export function hFieldPhi(r: number, I: number): number {
  return I / (TWO_PI * r);
}

// Folie S. 153: E_max = U / (r_i ln(r_a/r_i))
export function eMax(U: number, ri: number, x: number): number {
  return U / (ri * Math.log(x));
}

/* ------------------------------------------------------------------ 7.2.2 Leitungstheorie */

export type LineParams = { R: number; L: number; G: number; C: number };

// Gl. (7.2): Z′ = R′ + jωL′,  Y′ = G′ + jωC′
const zPrime = (p: LineParams, w: number): C => c(p.R, w * p.L);
const yPrime = (p: LineParams, w: number): C => c(p.G, w * p.C);

// Gl. (7.6): jk_z = γ = √(Y′Z′) = √((G′ + jωC′)(R′ + jωL′)) = α + jβ
export function gamma(p: LineParams, w: number): C {
  return csqrt(mul(yPrime(p, w), zPrime(p, w)));
}

// Gl. (7.5): Z_L = √(Z′/Y′) = √((R′ + jωL′)/(G′ + jωC′))
export function zLine(p: LineParams, w: number): C {
  return csqrt(div(zPrime(p, w), yPrime(p, w)));
}

// Gl. (7.8): v = ω/k = ω/Re(k_z);  aus jk_z = γ folgt Re(k_z) = Im(γ) = β
export function phaseVelocity(p: LineParams, w: number): number {
  return w / gamma(p, w).im;
}

// Gl. (7.7): Heaviside-Bedingung R′/L′ = G′/C′  →  G′ = R′C′/L′
export function heavisideG(R: number, L: number, C: number): number {
  return (R * C) / L;
}

/* ------------------------------------------------------------------ 7.2.5 R′, G′ */

// Folie S. 150: Eindringtiefe d = √(2/(ω µ_Leiter σ))
export function skinDepth(w: number, sigma: number, muLeiter = MU0): number {
  return Math.sqrt(2 / (w * muLeiter * sigma));
}

// Folie S. 150: Oberflächenwiderstand ℝ□ = 1/(σd) = √(ω µ_Leiter / (2σ))
export function surfaceResistance(w: number, sigma: number, muLeiter = MU0): number {
  return 1 / (sigma * skinDepth(w, sigma, muLeiter));
}

// Gl. (7.13): R′ = √(ω µ_Leiter/(2σ)) · 1/(2π) · (1/r_i + 1/r_a)
export function resistancePerLength(w: number, sigma: number, ri: number, ra: number): number {
  return (surfaceResistance(w, sigma) / TWO_PI) * (1 / ri + 1 / ra);
}

// Gl. (7.14): G′ = ωC′ tan θ_ε
export function conductancePerLength(w: number, cPrime: number, tanTheta: number): number {
  return w * cPrime * tanTheta;
}

/* ------------------------------------------------------------------ 7.3 Dämpfung */

/**
 * Gl. (7.15): α = α_R + α_G = ( R′/(2√(L′/C′)) + G′√(L′/C′)/2 ) · 1/cosh((δ_R − δ_G)/2)
 * mit sinh δ_R = R′/(ωL′), sinh δ_G = G′/(ωC′).
 * Liefert die Terme (1) = α_R und (2) = α_G sowie α mit dem Faktor (3), alles in Np/m.
 */
export function attenuation(p: LineParams, w: number) {
  const z = Math.sqrt(p.L / p.C);
  const alphaR = p.R / (2 * z); // Term (1)
  const alphaG = (p.G * z) / 2; // Term (2)
  const dR = Math.asinh(p.R / (w * p.L));
  const dG = Math.asinh(p.G / (w * p.C));
  const factor = 1 / Math.cosh((dR - dG) / 2); // Term (3)
  return { alphaR, alphaG, alpha: (alphaR + alphaG) * factor, factor };
}

// Abb. 7.4 (links): α_R ∝ (1 + r_a/r_i) / ln(r_a/r_i)   (bei festem r_a)
export const attenuationShape = (x: number) => (1 + x) / Math.log(x);

// Abb. 7.4 (Mitte): transportierte Leistung P ∝ ln(r_a/r_i) / (r_a/r_i)²
export const powerShape = (x: number) => Math.log(x) / (x * x);

// Abb. 7.4 (rechts) bzw. S. 151: Z_L √εr = η0/(2π) · ln(r_a/r_i)
export const zlTimesSqrtEr = (x: number) => (eta(1) / TWO_PI) * Math.log(x);

// Folie S. 153: U_max = E_max r_a · ln(r_a/r_i)/(r_a/r_i)  →  U_max/(E_max r_a) = ln x / x
export const voltageShape = (x: number) => Math.log(x) / x;

/* ------------------------------------------------------------------ 7.4 Zeitbereich */

// Gl. (7.19): U(0,0) = U_G · Z_L/(R_G + Z_L)
export function initialVoltage(UG: number, RG: number, ZL: number): number {
  return (UG * ZL) / (RG + ZL);
}

// Gl. (7.25): ρ_A = (R_A − Z_L)/(R_A + Z_L)   (Grenzfall R_A → ∞: ρ_A = 1)
export function reflA(RA: number, ZL: number): number {
  if (!isFinite(RA)) return 1;
  return (RA - ZL) / (RA + ZL);
}

// Gl. (7.26): ρ_G = (R_G − Z_L)/(R_G + Z_L)
export function reflG(RG: number, ZL: number): number {
  if (!isFinite(RG)) return 1;
  return (RG - ZL) / (RG + ZL);
}

// Gl. (7.28): U(0,∞) = U(l,∞) = U_G · R_A/(R_G + R_A)   (Grenzfall R_A → ∞: U_G)
export function finalVoltage(UG: number, RG: number, RA: number): number {
  if (!isFinite(RA)) return UG;
  return (UG * RA) / (RG + RA);
}

/** Eine Teilwelle: dir = +1 hinlaufend (startet bei z = 0), −1 rücklaufend (startet bei z = l). */
export type Wave = { dir: 1 | -1; t0: number; amp: number; n: number };

/**
 * Folge der Teilwellen (Zeiten in τ, Orte in l) durch wiederholte Anwendung von
 *   Gl. (7.19)  erste hinlaufende Welle U(0,0),
 *   Gl. (7.24)  U_r(l,τ) = U_v(l,τ) · ρ_A   (Reflexion am Ende, t = τ, 3τ, …),
 *   Gl. (7.27)  U_v(0,2τ) = U_v(0,0) + U_r(l,τ) · ρ_G  (neuer hinlaufender Anteil bei t = 2τ, 4τ, …).
 */
export function bounceWaves(UG: number, RG: number, ZL: number, RA: number, tMax: number): Wave[] {
  const rA = reflA(RA, ZL);
  const rG = reflG(RG, ZL);
  const waves: Wave[] = [];
  let amp = initialVoltage(UG, RG, ZL);
  let t0 = 0;
  let n = 0;
  while (t0 <= tMax && waves.length < 400) {
    waves.push({ dir: 1, t0, amp, n: n++ });
    const back = amp * rA; // Gl. (7.24)
    waves.push({ dir: -1, t0: t0 + 1, amp: back, n: n++ });
    amp = back * rG; // Gl. (7.27)
    t0 += 2;
    if (Math.abs(amp) < 1e-12 && Math.abs(back) < 1e-12) break;
  }
  return waves;
}

/** Zeit (in τ), zu der die Front einer Teilwelle den Ort z (in l) erreicht. */
export function arrivalTime(wv: Wave, z: number): number {
  return wv.t0 + (wv.dir === 1 ? z : 1 - z);
}

/**
 * Superposition (Gl. 7.21) aller bis zur Zeit t am Ort z eingetroffenen Teilwellen.
 * Strom über Gl. (7.22): I_v = U_v/Z_L, I_r = −U_r/Z_L.
 */
export function lineState(waves: Wave[], z: number, t: number, ZL: number) {
  let uv = 0;
  let ur = 0;
  for (const wv of waves) {
    if (t >= arrivalTime(wv, z) - 1e-12) {
      if (wv.dir === 1) uv += wv.amp;
      else ur += wv.amp;
    }
  }
  return { u: uv + ur, uv, ur, i: (uv - ur) / ZL };
}
