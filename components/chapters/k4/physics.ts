/**
 * Kapitel 4 – Grenzflächen. Physik-Funktionen, jede mit der Gleichung/Folie aus den
 * Folien Kapitel 4 (WS 2026/27), die sie umsetzt.
 *
 * Konventionen wie im Skriptum:
 *  - Zeitabhängigkeit e^{jωt}, Wellen e^{-jk·r}, Momentanwert = Re{Phasor · e^{jωt}}.
 *  - Bild 4.1 (Folie 40): x liegt in der Grenzfläche, z zeigt von Medium 1 (z < 0)
 *    nach Medium 2 (z > 0); y zeigt aus der Zeichenebene.
 *  - Felder normiert auf E0; Längen in Vielfachen von λ1, d. h. k1 = 2π.
 */
import { C, add, c, div, expj, scale, sqrt, sqrtDecaying, sub } from "@/lib/complex";
import { C0 } from "@/lib/constants";

export const DEG = Math.PI / 180;
const K = 2 * Math.PI; // k1 in Einheiten 1/λ1

/* ================================================================ 4.1.1 Ideale Dielektrika */

// Folie 42: n = n2/n1 = √(ε2/ε1)   (n_i = √ε_i, handschriftlich)
export const relIndex = (n1: number, n2: number) => n2 / n1;

// Folie 42, Snelliussches Brechungsgesetz: sinΘ1/sinΘ2 = √(ε2/ε1) = n2/n1.
// Liefert Θ2 in rad, NaN falls keine reelle Lösung existiert (Totalreflexion).
export function snellTheta2(theta1: number, n1: number, n2: number): number {
  const s2 = (n1 / n2) * Math.sin(theta1);
  return s2 <= 1 ? Math.asin(s2) : NaN;
}

// Folie 44, Brewster-Winkel: Γ_TM = 0 ⇐ tanΘ_B = √(ε2/ε1) = n2/n1 = n
export const brewsterAngle = (n: number) => Math.atan(n);

// Folie 45, Totalreflexion (n2 < n1): sinΘ_1T = n2/n1 = n
export const criticalAngle = (n: number) => (n < 1 ? Math.asin(n) : NaN);

/**
 * Der Wurzelausdruck √(n² − sin²Θ1) der Fresnelschen Formeln (Folie 42/43).
 * n² ist reell (ideale Dielektrika) oder komplex (Folie 45, n² = δ2/δ1).
 * Für n² − sin²Θ1 < 0 (Totalreflexion) bzw. komplexes n² wird der Zweig mit Im ≤ 0 genommen:
 * Nur dann klingt die transmittierte Welle e^{-jk1 √(…) z} in Medium 2 (z > 0) ab
 * (evaneszente Welle, Folie 44a). Für reelles positives Argument ist es die gewöhnliche Wurzel.
 */
export function rootTerm(nsq: C, theta1: number): C {
  const s = Math.sin(theta1);
  return sqrtDecaying(sub(nsq, c(s * s)));
}

// Folie 42, Fresnelsche Formel TM: Γ_TM = (n² cosΘ1 − √(n² − sin²Θ1)) / (n² cosΘ1 + √(n² − sin²Θ1))
export function gammaTM(nsq: C, theta1: number): C {
  const a = scale(nsq, Math.cos(theta1));
  const r = rootTerm(nsq, theta1);
  return div(sub(a, r), add(a, r));
}

// Folie 42, Fresnelsche Formel TM: T_TM = 2n cosΘ1 / (n² cosΘ1 + √(n² − sin²Θ1))
export function tTM(nsq: C, theta1: number): C {
  const n = sqrt(nsq);
  const a = scale(nsq, Math.cos(theta1));
  const r = rootTerm(nsq, theta1);
  return div(scale(n, 2 * Math.cos(theta1)), add(a, r));
}

// Folie 43, Fresnelsche Formel TE: Γ_TE = (cosΘ1 − √(n² − sin²Θ1)) / (cosΘ1 + √(n² − sin²Θ1))
export function gammaTE(nsq: C, theta1: number): C {
  const a = c(Math.cos(theta1));
  const r = rootTerm(nsq, theta1);
  return div(sub(a, r), add(a, r));
}

// Folie 43, Fresnelsche Formel TE: T_TE = 2 cosΘ1 / (cosΘ1 + √(n² − sin²Θ1))
export function tTE(nsq: C, theta1: number): C {
  const a = c(Math.cos(theta1));
  const r = rootTerm(nsq, theta1);
  return div(c(2 * Math.cos(theta1)), add(a, r));
}

/**
 * Folie 45, "Phasenwinkel bei Reflexion": φ = arg Γ (Γ = |Γ| e^{jφ}).
 * Ausgabe im Bereich (−π/2, 3π/2], damit ein negatives reelles Γ eindeutig als φ = π erscheint
 * (Θ1 > Θ_B: Γ_TM < 0, φ_TM = π).
 */
export function phase(G: C): number {
  let p = Math.atan2(G.im, G.re);
  if (p <= -Math.PI / 2) p += 2 * Math.PI;
  return p;
}

/* ================================================================ Feldbild (Ansatz Folie 41) */

export type Pol = "TE" | "TM";

/** Alle für das Feldbild nötigen Größen bei gegebenem n1, n2, Θ1. */
export type InterfaceState = {
  n: number;
  nsq: C;
  sin1: number;
  cos1: number;
  G: C;
  T: C;
  /** w = √(n² − sin²Θ1) = n cosΘ2 (Folie 42: beide Formen der Fresnelschen Formeln), ggf. komplex */
  w: C;
  /** cosΘt = w/n, sinΘt = sinΘ1/n (Snellius) – bei Totalreflexion ist cosΘt imaginär */
  cosT: C;
  sinT: number;
  total: boolean;
};

export function interfaceState(n1: number, n2: number, theta1: number, pol: Pol): InterfaceState {
  const n = relIndex(n1, n2);
  const nsq = c(n * n);
  const sin1 = Math.sin(theta1);
  const cos1 = Math.cos(theta1);
  const w = rootTerm(nsq, theta1);
  return {
    n,
    nsq,
    sin1,
    cos1,
    G: pol === "TE" ? gammaTE(nsq, theta1) : gammaTM(nsq, theta1),
    T: pol === "TE" ? tTE(nsq, theta1) : tTM(nsq, theta1),
    w,
    cosT: scale(w, 1 / n),
    sinT: sin1 / n,
    total: w.im < -1e-12,
  };
}

/** e^{-jk1(x sinΘ1 + σ z cosΘ1)}: σ = +1 einfallende, σ = −1 reflektierte Welle (Folie 41). */
function wave1(x: number, z: number, s: InterfaceState, sigma: 1 | -1): C {
  return expj(-K * (x * s.sin1 + sigma * z * s.cos1));
}

/**
 * Transmittierte Welle e^{-jk2(x sinΘt + z cosΘt)} (Folie 41) mit k2 sinΘt = k1 sinΘ1 (Folie 41, "∀x")
 * und k2 cosΘt = k1 √(n² − sin²Θ1) = k1 w. Bei Totalreflexion ist w = −j|w|: e^{-k1|w|z} klingt ab.
 */
function wave2(x: number, z: number, s: InterfaceState): C {
  const amp = Math.exp(K * s.w.im * z);
  const ph = -K * (x * s.sin1 + s.w.re * z);
  return { re: amp * Math.cos(ph), im: amp * Math.sin(ph) };
}

const cm = (a: C, b: C): C => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });

/**
 * TE-Fall (Folie 43): E zeigt bei allen drei Wellen in dieselbe Richtung ±i_y (Bild Folie 43).
 * E_y/E0 = e^{…e} + Γ_TE e^{…r}  (z < 0),   T_TE e^{…t}  (z > 0).
 */
export function fieldTE(x: number, z: number, s: InterfaceState): C {
  if (z < 0) return add(wave1(x, z, s, 1), cm(s.G, wave1(x, z, s, -1)));
  return cm(s.T, wave2(x, z, s));
}

/**
 * TM-Fall, Ansatz Folie 41:
 *  E_e = E0 (cosΘe i_x − sinΘe i_z) e^{…},  E_r = Γ E0 (−cosΘr i_x − sinΘr i_z) e^{…},
 *  E_t = T E0 (cosΘt i_x − sinΘt i_z) e^{…}.
 */
export function fieldTMx(x: number, z: number, s: InterfaceState): C {
  if (z < 0) return scale(sub(wave1(x, z, s, 1), cm(s.G, wave1(x, z, s, -1))), s.cos1);
  return cm(cm(s.T, s.cosT), wave2(x, z, s));
}
export function fieldTMz(x: number, z: number, s: InterfaceState): C {
  if (z < 0) return scale(add(wave1(x, z, s, 1), cm(s.G, wave1(x, z, s, -1))), -s.sin1);
  return scale(cm(s.T, wave2(x, z, s)), -s.sinT);
}

/* ================================================================ 4.1.2 Nichtideale Dielektrika */

// Folie 45: δ_{1,2} = ε_{1,2} − jσ_{1,2}/ω.  Relativ zu ε0 und mit s = σ/(ωε)
// (Fragenkatalog Fr. 23: δ = ε − jσ/ω = ε(1 − js)):  δ/ε0 = εr (1 − j s)
export const deltaRel = (epsR: number, s: number): C => c(epsR, -epsR * s);

// Folie 45: n² = δ2/δ1
export const nSquared = (delta1: C, delta2: C): C => div(delta2, delta1);

/* ================================================================ 4.2 Ideal leitfähiges Metall */

// Gl. (4.3), TM-Fall mit Γ_TM = 1 (Folie 48), z < 0, normiert auf E0, Längen in λ1:
//  E_x = −2j E0 cosΘ sin(k1 z cosΘ) e^{-jk1 x sinΘ}
export function metalEx(x: number, z: number, theta: number): C {
  const a = -2 * Math.cos(theta) * Math.sin(K * z * Math.cos(theta));
  const e = expj(-K * x * Math.sin(theta));
  return { re: -a * e.im, im: a * e.re }; // j·a·e
}
//  E_z = −2 E0 sinΘ cos(k1 z cosΘ) e^{-jk1 x sinΘ}
export function metalEz(x: number, z: number, theta: number): C {
  return scale(expj(-K * x * Math.sin(theta)), -2 * Math.sin(theta) * Math.cos(K * z * Math.cos(theta)));
}
// Folie 48: H_ges = 2 (E0/η1) cos(k1 z cosΘ) e^{-jk1 x sinΘ} i_y   →   η1 H_y / E0
export function metalEtaHy(x: number, z: number, theta: number): C {
  return scale(expj(-K * x * Math.sin(theta)), 2 * Math.cos(K * z * Math.cos(theta)));
}

/* ================================================================ 4.3 Parallelplattenleitung */

// Gl. (4.4) mit (4.5) (k1 → k0, λ1 → λ0): d = m λ0 / (2 cosΘ_m)  ⇒  cosΘ_m = m λ0 / (2d)
// (handschriftlich Folie 52: cosΘ_m · d = m · λ0/2). Liefert NaN, wenn kein reeller Winkel existiert.
export function thetaM(m: number, lambda0: number, d: number): number {
  const q = (m * lambda0) / (2 * d);
  return q <= 1 ? Math.acos(q) : NaN;
}

// Gl. (4.8): f_G,m = m c / (2d)
export const cutoffFrequency = (m: number, d: number, c = C0) => (m * c) / (2 * d);

// Gl. (4.9): λ_G,m = c / f_G,m = 2d/m
export const cutoffWavelength = (m: number, d: number) => (2 * d) / m;

// Gl. (4.11): λ_H,m = λ0 / √(1 − (λ0/λ_G,m)²)   (gleichwertig (4.6) λ_H,m = λ0/sinΘ_m und (4.10))
export function guideWavelength(lambda0: number, lambdaG: number): number {
  const q = lambda0 / lambdaG;
  return q < 1 ? lambda0 / Math.sqrt(1 - q * q) : NaN;
}

/**
 * Feld zwischen den Platten (z = −d … 0) für den Modus mit Winkel Θ_m: Gl. (4.3) mit k1 → k0 (4.5).
 * Längen in Einheiten von d, k0 d = 2π d/λ0.  comp: "ex" | "ez" | "hy" (η0 H_y / E0).
 */
export function plateField(comp: "ex" | "ez" | "hy", xd: number, zd: number, theta: number, k0d: number): C {
  const e = expj(-k0d * xd * Math.sin(theta));
  const kz = k0d * zd * Math.cos(theta);
  if (comp === "ex") {
    const a = -2 * Math.cos(theta) * Math.sin(kz);
    return { re: -a * e.im, im: a * e.re };
  }
  if (comp === "ez") return scale(e, -2 * Math.sin(theta) * Math.cos(kz));
  return scale(e, 2 * Math.cos(kz));
}
