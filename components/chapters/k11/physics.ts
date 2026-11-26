/**
 * Kapitel 11 – Antennen. Alle Formeln aus dem Gesamtfoliensatz S. 190–245,
 * dem Übungsskriptum (Bsp. 16–19) und dem Fragenkatalog.
 * Gleichungsnummern wie handschriftlich korrigiert (11.x).
 */
import { C0, ETA0 } from "@/lib/constants";
import { C, abs, add, c, div, expj, mul, sub } from "@/lib/complex";

const PI = Math.PI;

/** λ = c0 / f  (Gl. 3.14, Vakuum) */
export const lambdaOf = (f: number) => C0 / f;
export const toDb = (x: number) => 10 * Math.log10(x);
export const fromDb = (db: number) => 10 ** (db / 10);

/* ------------------------------------------------------------ 11.2 Rayleighdistanz */

/**
 * Gl. (11.6), zweite Zeile: |r − r'| = √((r − r' cos ψ)² + r'² sin² ψ).
 * Phasenfehler der Fernfeldnäherung (11.4) |r − r'| ≈ r − r' cos ψ:
 *   Δα = k·Δr = k (|r − r'| − (r − r' cos ψ)).
 * Numerisch stabil umgeformt (a = r − r' cos ψ, b = r' sin ψ): √(a²+b²) − a = b² / (√(a²+b²) + a).
 */
export function phaseErrorExact(r: number, rp: number, psi: number, lambda: number) {
  const a = r - rp * Math.cos(psi);
  const b = rp * Math.sin(psi);
  const dr = (b * b) / (Math.hypot(a, b) + a);
  return ((2 * PI) / lambda) * dr;
}

/** Gl. (11.7): Δα = (2π/λ) · r'² sin²ψ / (2 (r − r' cos ψ)) */
export const phaseError117 = (r: number, rp: number, psi: number, lambda: number) =>
  ((2 * PI) / lambda) * ((rp * rp * Math.sin(psi) ** 2) / (2 * (r - rp * Math.cos(psi))));

/** Gl. (11.8): Δα_max = π r'² / (λ r)  (ψ = π/2) */
export const phaseErrorMax = (r: number, rp: number, lambda: number) => (PI * rp * rp) / (lambda * r);

/** Gl. (11.10): r_R = 2D²/λ  (+λ) */
export const rayleighDistance = (D: number, lambda: number) => (2 * D * D) / lambda;

/** Gl. (11.8) nach r aufgelöst – „modifizierte Rayleighdistanz“ für einen anderen Phasenfehler (Übung 18) */
export const distanceForPhaseError = (D: number, lambda: number, dAlpha: number) => (PI * D * D) / (lambda * dAlpha);

/* ------------------------------------------------------------ 11.3 Richtdiagramm */

/** Gl. (11.14): Hertz'scher Dipol f(ϑ, φ) = sin ϑ */
export const fHD = (theta: number) => Math.abs(Math.sin(theta));

/** Übung 17 / Übung 16 / Fragenkatalog BSP 25: f = cosⁿϑ für 0 ≤ ϑ ≤ π/2, sonst 0 */
export const fCosN = (n: number) => (theta: number) => (theta <= PI / 2 ? Math.cos(theta) ** n : 0);

/* ------------------------------------------------------------ 11.4 Gewinn */

/**
 * Gl. (11.24): Ω_ä = ∫₀^{2π} ∫₀^π |f(ϑ,φ)|² sin ϑ dϑ dφ, numerisch (Simpson in ϑ, Trapez in φ).
 * nPh = 1 → f hängt nicht von φ ab (Faktor 2π).
 */
export function equivalentSolidAngle(f: (theta: number, phi: number) => number, nTh = 1200, nPh = 1): number {
  const n = nTh % 2 === 0 ? nTh : nTh + 1;
  const h = PI / n;
  let total = 0;
  for (let j = 0; j < nPh; j++) {
    const phi = (2 * PI * j) / nPh;
    let s = 0;
    for (let i = 0; i <= n; i++) {
      const th = i * h;
      const v = f(th, phi);
      const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
      s += w * v * v * Math.sin(th);
    }
    total += (s * h) / 3;
  }
  return (total * 2 * PI) / nPh;
}

/** Gl. (11.25): D = 4π / Ω_ä */
export const directivity = (omega: number) => (4 * PI) / omega;

/** Gl. (11.42) bzw. (11.45): G_HD = e_DUT · (8π/3) / Ω_ä */
export const gainOverHD = (omega: number, e = 1) => (e * (8 * PI) / 3) / omega;

/** Übung 17, Teil 3: G_ISO = D · e */
export const gainIso = (D: number, e: number) => D * e;

/** Notiz S. 211: G_ISO(HD) = 3/2 ≙ 1,76 dB;  λ/2-Dipol: 1,64 ≙ 2,15 dB */
export const G_ISO_HD = 1.5;
export const G_ISO_HALFWAVE = 1.64;

/** Übung 16: Schätzformeln mit der Halbwertsbreite Δα° in Grad */
export const gainPyramid = (hpbwDeg: number) => 41253 / (hpbwDeg * hpbwDeg);
export const gainCone = (hpbwDeg: number) => 52525 / (hpbwDeg * hpbwDeg);

/**
 * Halbwertsbreite (Übung 16: 1/√2 = f(Δα/2)): Winkelabstand der beiden Richtungen
 * um ϑ_max, in denen f auf 1/√2 abgefallen ist (numerische Suche).
 */
export function halfPowerBeamwidth(f: (theta: number) => number, thetaMax: number): number {
  const target = 1 / Math.SQRT2;
  const find = (dir: 1 | -1) => {
    const step = 1e-4;
    let t = thetaMax;
    while (t >= 0 && t <= PI && f(t) >= target) t += dir * step;
    return Math.min(Math.max(t, 0), PI);
  };
  // Keule auf der Achse (ϑ_max = 0): symmetrisch zur z-Achse → Δα = 2 ϑ_{1/√2}
  if (thetaMax === 0) return 2 * find(1);
  return find(1) - find(-1);
}

/**
 * Äquivalenter Kegel (Quasi-Kegel, Übung 16, ohne Näherung sin ϑ ≈ ϑ):
 * Ω = ∫₀^{2π} dφ ∫₀^{α} sin ϑ dϑ = 2π (1 − cos α)  →  α = arccos(1 − Ω/2π)
 */
export const equivalentConeHalfAngle = (omega: number) => Math.acos(Math.max(-1, 1 - omega / (2 * PI)));

/** Äquivalenter „Gürtel“ um ϑ = π/2 (gleiche Integration): Ω = 4π sin β → β = arcsin(Ω/4π) */
export const equivalentBeltHalfWidth = (omega: number) => Math.asin(Math.min(1, omega / (4 * PI)));

/* ------------------------------------------------------------ 11.4.4 Fläche und Gewinn */

/** Gl. (11.51): G_iso = (4π/λ²) A w = (4π/λ²) A_e */
export const apertureGain = (A: number, w: number, lambda: number) => ((4 * PI) / (lambda * lambda)) * A * w;

/** Kreisförmige Apertur (Übung 21): A = D² π / 4 */
export const circleArea = (D: number) => (D * D * PI) / 4;

/** Übung 21: Öffnungswinkel θ_3dB ≈ λ / D_eff mit D_eff = D √w */
export const beamwidthApprox = (lambda: number, D: number, w: number) => lambda / (D * Math.sqrt(w));

/* ------------------------------------------------------------ 11.4.5 EIRP */

/** Gl. (11.54): EIRP = P_L · G_Iso */
export const eirp = (pL: number, gIso: number) => pL * gIso;

/** Gl. (11.46): T_e(r) = G · P_s / (4π r²) */
export const powerDensity = (g: number, ps: number, r: number) => (g * ps) / (4 * PI * r * r);

/** Gl. (11.48): T_e = |E|² / (2η)  →  |E| = √(2 η T_e) */
export const fieldFromDensity = (te: number, eta = ETA0) => Math.sqrt(2 * eta * te);

/* ------------------------------------------------------------ 11.6 Impedanz */

/** Gl. (11.74): R_A = (2/3) π η (s/λ)² – Strahlungswiderstand des Hertz'schen Dipols */
export const radiationResistanceHD = (sOverLambda: number, eta = ETA0) => (2 / 3) * PI * eta * sOverLambda ** 2;

/** Gl. (11.73): P_r = (1/3) π η (s²/λ²) |I|²  →  |I| für gegebene Strahlungsleistung */
export const currentForPower = (pr: number, sOverLambda: number, eta = ETA0) =>
  Math.sqrt(pr / ((1 / 3) * PI * eta * sOverLambda ** 2));

/** Folie S. 220: Antenneneffizienz η_eff = R_S / (R_S + R_V) */
export const antennaEfficiency = (rs: number, rv: number) => rs / (rs + rv);

/* ------------------------------------------------------------ 11.7 Anpassung, VSWR */

/** Gl. (7.25) (Reflexionsfaktor am Leitungsende; Hinweis dort „siehe Kap. 11.6“): ρ = (Z_A − Z_L)/(Z_A + Z_L) */
export const reflection = (zA: C, zL: number): C => div(sub(zA, c(zL)), add(zA, c(zL)));

/** Gl. (11.67), S. 224: m = VSWR = (1 + |ρ|)/(1 − |ρ|) */
export const vswr = (rhoAbs: number) => (1 + rhoAbs) / (1 - rhoAbs);

/**
 * Gl. (7.3): U(z) = U_v e^{−jkz} + U_r e^{+jkz}, Antenne bei z = 0 mit U_r = ρ U_v (7.24).
 * Rückgabe U(z)/U_v.
 */
export const lineVoltage = (rho: C, zOverLambda: number): C => {
  const kz = 2 * PI * zOverLambda;
  return add(expj(-kz), mul(rho, expj(kz)));
};

export const absC = (z: C) => abs(z);

/* ------------------------------------------------------------ 11.9 Mean Effective Gain */

/**
 * Gekippter Hertz'scher Dipol (Rahmenantenne aus Übung 19 hat dasselbe f = sin ϑ):
 * Achse a = (sin τ, 0, cos τ) (Telefon um τ gegen die Vertikale geneigt, reine Geometrie);
 * f = sin γ mit cos γ = e_r · a.
 */
export function fTiltedDipole(theta: number, phi: number, tilt: number) {
  const cg = Math.sin(theta) * Math.cos(phi) * Math.sin(tilt) + Math.cos(theta) * Math.cos(tilt);
  return Math.sqrt(Math.max(0, 1 - cg * cg));
}

/** Gl. (11.82) mit Isotropstrahler als Referenz (f_REF = 1): G(ϑ,φ) = G_ISO |f(ϑ,φ)|² */
export const directionalGain = (gIso: number, f: number) => gIso * f * f;

/**
 * Gl. (11.83) MEG = ∫ G(ϑ,φ) p(ϑ,φ) dΩ, ausgewertet wie in Übung 19 (Einfall gleich wahrscheinlich
 * in ϑ₁…ϑ₂, φ₁…φ₂):  MEG = ∫∫ G sin ϑ dϑ dφ / ∫∫ dϑ dφ   (Mittelpunktsregel).
 */
export function meanEffectiveGain(
  G: (theta: number, phi: number) => number,
  th1: number,
  th2: number,
  ph1: number,
  ph2: number,
  n = 120,
) {
  const dth = (th2 - th1) / n;
  const dph = (ph2 - ph1) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const th = th1 + (i + 0.5) * dth;
    const st = Math.sin(th);
    for (let j = 0; j < n; j++) s += G(th, ph1 + (j + 0.5) * dph) * st;
  }
  return (s * dth * dph) / ((th2 - th1) * (ph2 - ph1));
}
