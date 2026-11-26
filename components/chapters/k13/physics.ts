/**
 * Kapitel 13 – Mehrwegeausbreitung.
 * Quelle: Gesamtfoliensatz 2022/23, S. 274–294 (handschriftlich auf 13.x korrigierte Nummern;
 * nicht umnummerierte Gleichungen tragen die gedruckte Nummer 12.19, 12.20, 12.23),
 * Übungsskriptum Bsp. 24 und 25.
 * Jede Funktion nennt die Gleichung bzw. Folie, die sie umsetzt.
 */
import { C, add, arg, conj, expj, mul, scale } from "@/lib/complex";
import { C0 } from "@/lib/constants";
import { TAU } from "@/lib/math";

/* ================================================================ 13.1 Zeitinvariante Zweiwegeausbreitung */

// Gl. (13.1): τ₁ = d₁/c, τ₂ = d₂/c
export const pathDelay = (d: number) => d / C0;
// Gl. (13.1) nach d umgestellt: d = c·τ
export const pathLength = (tau: number) => C0 * tau;

// Gl. (13.3): H(jω) = A₁ e^{−jωτ₁} + A₂ e^{−jωτ₂}  (Fouriertransformierte der Stoßantwort (13.2))
export function twoPathH(A1: number, A2: number, tau1: number, tau2: number, omega: number): C {
  return add(scale(expj(-omega * tau1), A1), scale(expj(-omega * tau2), A2));
}

// Gl. (13.4): |H(jω)| = √(A₁² + A₂² + 2A₁A₂ cos(ωΔτ)),  Δτ = τ₂ − τ₁
export function twoPathMag(A1: number, A2: number, dTau: number, omega: number): number {
  return Math.sqrt(Math.max(0, A1 * A1 + A2 * A2 + 2 * A1 * A2 * Math.cos(omega * dTau)));
}

// Gl. (13.4) bei cos(ωΔτ) = +1: Maximum H₀ = A₁ + A₂ (Bezugswert der Kurve H/H₀ auf S. 276)
export const twoPathMax = (A1: number, A2: number) => A1 + A2;

// Gl. (13.4) bei cos(ωΔτ) = −1: Schwundlochtiefe = kleinste/größte Amplitude = |A₁ − A₂|/(A₁ + A₂)
// (so auch im Übungsskriptum, Bsp. 24.3: (E₁ − E₂)/(E₁ + E₂))
export const notchDepth = (A1: number, A2: number) => Math.abs(A1 - A2) / (A1 + A2);

// Gl. (13.5): Δf_Notch = 1/Δτ
export const notchSpacing = (dTau: number) => 1 / dTau;

// Lage der Schwundlöcher: cos(ωΔτ) = −1 in (13.4)  ⇒  f·Δτ = m + ½
export function notchFrequencies(dTau: number, fMin: number, fMax: number): number[] {
  const out: number[] = [];
  const m0 = Math.ceil(fMin * dTau - 0.5);
  for (let m = m0; (m + 0.5) / dTau <= fMax; m++) out.push((m + 0.5) / dTau);
  return out;
}

// Gl. (13.6): H = |H| e^{jφ_H};  Gl. (13.7): τ_Gr = −dφ_H/dω,
// numerisch als zentraler Differenzenquotient: φ(ω+δ) − φ(ω−δ) = arg(H(ω+δ)·H*(ω−δ))
export function groupDelay(H: (omega: number) => C, omega: number, dOmega: number): number {
  const ratio = mul(H(omega + dOmega), conj(H(omega - dOmega)));
  return -arg(ratio) / (2 * dOmega);
}

/* ================================================================ Welle 1 + Welle 2 (S. 278) */

// λ = c/f
export const wavelength = (f: number) => C0 / f;

// Gl. (13.8): Ẽ(r) = Ẽ₁ e^{−j k₁·r} + Ẽ₂ e^{−j k₂·r},  k_i = k (cos α_i, sin α_i)
export function twoWaveField(E1: number, alpha1: number, E2: number, alpha2: number, k: number, x: number, y: number): C {
  const p1 = -k * (x * Math.cos(alpha1) + y * Math.sin(alpha1));
  const p2 = -k * (x * Math.cos(alpha2) + y * Math.sin(alpha2));
  return { re: E1 * Math.cos(p1) + E2 * Math.cos(p2), im: E1 * Math.sin(p1) + E2 * Math.sin(p2) };
}

// Übungsskriptum Bsp. 24.2: Abstand zweier Schwundtäler λ_S = λ / (2 sin(φ/2)), φ = Winkel zwischen den Wellen
export const fadingSpacing = (lambda: number, phi: number) => lambda / (2 * Math.sin(phi / 2));

// Übungsskriptum Bsp. 24.2: maximale Schwundrate v/λ_S (Fahrt senkrecht zu den Wellenbergen)
export const maxFadingRate = (v: number, lambdaS: number) => v / lambdaS;

/* ================================================================ 13.2 Zeitvariante Zweiwegeausbreitung */

// Gl. (13.12): Δf_D = −(v/λ) cos γ = −f·(v/c)·cos γ   (γ = 0 ergibt Gl. (13.11): Δf_D = −v/λ)
export const dopplerShift = (f: number, v: number, gamma: number) => -((f * v) / C0) * Math.cos(gamma);

// Folie S. 280: Schwebung im Zeitbereich mit der Periode 1/|f₂ − f₁|
export const beatPeriod = (f1: number, f2: number) => 1 / Math.abs(f2 - f1);

/* ================================================================ 13.3 Statistische Beschreibung */

export type PlaneWave = { A: number; alpha: number; Phi: number };

// Folie S. 281: E_i(x,y) = A_i · e^{−jk(x cos α_i + y sin α_i)} · exp(jΦ_i), Gesamtfeld = Σ E_i
// (S. 286: LOS-Welle E₉ mit α = 0°, Φ = 0° wird einfach mitaddiert)
export function planeWaveSum(waves: PlaneWave[], k: number, x: number, y: number): C {
  let re = 0;
  let im = 0;
  for (const w of waves) {
    const p = -k * (x * Math.cos(w.alpha) + y * Math.sin(w.alpha)) + w.Phi;
    re += w.A * Math.cos(p);
    im += w.A * Math.sin(p);
  }
  return { re, im };
}

// Gl. (13.13): p(E) = 1/(σ√(2π)) · e^{−E²/(2σ²)}
export const gaussPdf = (E: number, sigma: number) => Math.exp(-(E * E) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));

// Gl. (13.14)–(13.16): Varianz = mean(E²) − mean(E)²; mittelwertfrei: σ² = mean(Re(E)²) = P_m
export function variance(v: ArrayLike<number>): number {
  let s = 0;
  let s2 = 0;
  for (let i = 0; i < v.length; i++) {
    s += v[i];
    s2 += v[i] * v[i];
  }
  const m = s / v.length;
  return s2 / v.length - m * m;
}

// quadratischer Mittelwert mean(a²) (für (13.18) bzw. (12.20))
export function meanSquare(v: ArrayLike<number>): number {
  let s2 = 0;
  for (let i = 0; i < v.length; i++) s2 += v[i] * v[i];
  return s2 / v.length;
}

// Folie S. 283: gleichverteilte Phase, p(φ) = 1/(2π)
export const uniformPhasePdf = 1 / (2 * Math.PI);

// Gl. (13.17): Rayleigh-Verteilung p(a) = a/σ² · exp(−a²/(2σ²))
export const rayleighPdf = (a: number, sigma: number) =>
  a < 0 ? 0 : (a / (sigma * sigma)) * Math.exp(-(a * a) / (2 * sigma * sigma));

// Gl. (13.18): Mittelwert ā = σ√(π/2), quadrat. Mittelwert 2σ², Varianz 0,429σ², Median a₅₀ = σ√(2 ln 2) = 1,18σ
export const rayleighMean = (sigma: number) => sigma * Math.sqrt(Math.PI / 2);
export const rayleighMeanSquare = (sigma: number) => 2 * sigma * sigma;
export const rayleighVariance = (sigma: number) => 2 * sigma * sigma - (sigma * sigma * Math.PI) / 2;
export const rayleighMedian = (sigma: number) => sigma * Math.sqrt(2 * Math.LN2);

// Numerische Auswertung der Besselfunktion I₀ aus (12.19), skaliert gegen Überlauf:
// e^{−x}·I₀(x) = (1/π) ∫₀^π e^{x(cos θ − 1)} dθ   (Simpson-Regel)
function besselI0Scaled(x: number): number {
  const n = 240;
  const h = Math.PI / n;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    s += w * Math.exp(x * (Math.cos(i * h) - 1));
  }
  return (s * h) / 3 / Math.PI;
}

// Gl. (12.19): Rice-Verteilung p(a) = a/σ² · exp(−(a² + A²)/(2σ²)) · I₀(aA/σ²)
// (umgeformt: exp(−(a²+A²)/(2σ²))·I₀(x) = exp(−(a−A)²/(2σ²))·[e^{−x} I₀(x)], x = aA/σ²)
export function ricePdf(a: number, A: number, sigma: number): number {
  if (a < 0) return 0;
  if (A <= 0) return rayleighPdf(a, sigma);
  const s2 = sigma * sigma;
  return (a / s2) * Math.exp(-((a - A) ** 2) / (2 * s2)) * besselI0Scaled((a * A) / s2);
}

// Gl. (12.20): quadratischer Mittelwert mean(a²) = 2σ² + A²  →  σ = √((mean(a²) − A²)/2)
export const riceMeanSquare = (A: number, sigma: number) => 2 * sigma * sigma + A * A;
export const riceSigmaFromMeanSquare = (ms: number, A: number) => Math.sqrt(Math.max(1e-12, (ms - A * A) / 2));

// Folie S. 287: Leistungsverhältnis K = A²/(2σ²)
export const riceK = (A: number, sigma: number) => (A * A) / (2 * sigma * sigma);

/* ================================================================ 13.4 Klein- und großräumiger Schwund */

// Gl. (13.21): P_e/P_S = G_S·G_E·(λ/(4π d₀))²·(d₀/d)ⁿ, hier in dB:
// P_e = P_S + G_S + G_E + 20·lg(λ/(4π d₀)) + 10·n·lg(d₀/d)
export function receivedPowerDb(PsDb: number, GsDb: number, GeDb: number, lambda: number, d0: number, d: number, n: number) {
  return PsDb + GsDb + GeDb + 20 * Math.log10(lambda / (4 * Math.PI * d0)) + 10 * n * Math.log10(d0 / d);
}

// Gl. (13.22): p(F) = 1/(σ_F√(2π)) · exp(−(F − M)²/(2σ_F²))  (F, M in dBm)
export const lognormalPdf = (F: number, M: number, sigmaF: number) => gaussPdf(F - M, sigmaF);

// Numerisches Hilfsmittel (keine Skriptum-Formel): standardnormalverteilte Zufallszahl (Box-Muller),
// um lokale Mittelwerte F gemäß (13.22) zu ziehen. rng = seededRandom(...)
export function standardNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2);
}

/* ================================================================ 13.5 – 13.7 Bandbreite, Zeitdispersion, Kanalparameter */

export type Tap = { tau: number; amp: C };

// Gl. (13.2)/(13.3) mit K statt 2 Pfaden (Kanal-Impulsantwort h_K(τ) mit Pfaden τ₁ … τ_K, S. 291/292):
// h(τ) = Σ A_i δ(τ − τ_i)  ⇒  H(f) = Σ A_i e^{−j2πfτ_i}
export function multipathH(taps: Tap[], f: number): C {
  let re = 0;
  let im = 0;
  for (const t of taps) {
    const e = mul(t.amp, expj(-TAU * f * t.tau));
    re += e.re;
    im += e.im;
  }
  return { re, im };
}

// Gl. (12.23): schmalbandig, wenn B_S·Δτ_max ≪ 1
export const bandwidthDelayProduct = (Bs: number, dTauMax: number) => Bs * dTauMax;

// Folie S. 294: T_m = ∫τP(τ)dτ / ∫P(τ)dτ   (diskretes Profil P(τ) = Σ P_i δ(τ − τ_i) → Summen)
export function meanDelay(profile: { tau: number; P: number }[]): number {
  let s0 = 0;
  let s1 = 0;
  for (const p of profile) {
    s0 += p.P;
    s1 += p.tau * p.P;
  }
  return s1 / s0;
}

// Folie S. 294: S² = ∫τ²P(τ)dτ / ∫P(τ)dτ − T_m²
export function rmsDelaySpread(profile: { tau: number; P: number }[]): number {
  let s0 = 0;
  let s2 = 0;
  for (const p of profile) {
    s0 += p.P;
    s2 += p.tau * p.tau * p.P;
  }
  const Tm = meanDelay(profile);
  return Math.sqrt(Math.max(0, s2 / s0 - Tm * Tm));
}

// Übungsskriptum Bsp. 25.3: starke ISI ab einer Verzögerung von einer halben Symboldauer (Δτ_max ≥ T/2)
export const strongISI = (dTauMax: number, T: number) => dTauMax >= T / 2;
