/**
 * Kapitel 8 · Ebener dielektrischer Wellenleiter — Physik.
 * Quellen: Gesamtfoliensatz S. 159–164 (Gl. 8.1–8.9) und Übung 9 (TM-Wellen).
 *
 * Geometrie (S. 159): metallische, verlustlose Platte bei x = 0, Dielektrikum ε1 (Raum 1) für
 * 0 ≤ x ≤ d, darüber ε2 < ε1 (Raum 2), ∂/∂y ≡ 0, Felder ∝ e^{−j k_z z}, Zeitabhängigkeit e^{jωt}.
 * SI-Einheiten: d in m, ω in 1/s, k in rad/m.
 */
import { EPS0, MU0 } from "@/lib/constants";
import { c, expj, instant, mul } from "@/lib/complex";

export type Guide = { d: number; er1: number; er2: number };
export type ModeSol = { xi: number; eta: number; kx1: number; kx2: number; kz: number };

const PI = Math.PI;
/** Obergrenze für die Zahl gezeichneter Moden (nur Rechenaufwand, keine Physik) */
export const MAX_MODES = 16;

/** ε = εr·ε0 (handschriftlich S. 162: ε1 = εr,1·ε0, n1² = εr,1, n2² = εr,2) */
export const permittivity = (er: number) => er * EPS0;

/** Gl. (8.3), rechte Seite (handschriftlich „= k1²“): k1 = ω√(ε1µ0) */
export const k1 = (w: number, g: Guide) => w * Math.sqrt(permittivity(g.er1) * MU0);
/** Gl. (8.4), rechte Seite (handschriftlich „= k2²“): k2 = ω√(ε2µ0) */
export const k2 = (w: number, g: Guide) => w * Math.sqrt(permittivity(g.er2) * MU0);

/** Gl. (8.3): k_x1² + k_z² = ω²ε1µ0  →  k_x1 = √(ω²ε1µ0 − k_z²) */
export const kx1FromKz = (kz: number, w: number, g: Guide) => Math.sqrt(Math.max(0, k1(w, g) ** 2 - kz * kz));
/** Gl. (8.4): −k_x2² + k_z² = ω²ε2µ0  →  k_x2 = √(k_z² − ω²ε2µ0) */
export const kx2FromKz = (kz: number, w: number, g: Guide) => Math.sqrt(Math.max(0, kz * kz - k2(w, g) ** 2));

/** Randbedingung S. 161, tangentielles E-Feld stetig: A2 = −(k_x2/k_x1)·A1·sin(k_x1 d)  (Rückgabe A2/A1) */
export const a2FromE = (kx1: number, kx2: number, d: number) => -(kx2 / kx1) * Math.sin(kx1 * d);
/** Randbedingung S. 161, tangentielles H-Feld stetig: A2 = A1·cos(k_x1 d)  (Rückgabe A2/A1) */
export const a2FromH = (kx1: number, d: number) => Math.cos(kx1 * d);

/** Gl. (8.5), linke Seite: (k_x2/k_x1)·tan(k_x1 d) + 1  (= 0 für eine geführte TE-Welle) */
export function lhs85(kz: number, w: number, g: Guide) {
  const a = kx1FromKz(kz, w, g);
  const b = kx2FromKz(kz, w, g);
  return (b / a) * Math.tan(a * g.d) + 1;
}

/**
 * Modale Lösungen S. 160 (TE), Gl. (8.1), (8.2) — normiert auf A1 und den gemeinsamen Faktor:
 *   ey := E_y / (−jωµ0 A1 e^{−jk_z z}),   hz := H_z / (A1 e^{−jk_z z})
 *   Raum 1: E_y1 = −(jωµ0/k_x1)·A1·sin(k_x1 x)·e^{−jk_z z},   H_z1 = A1·cos(k_x1 x)·e^{−jk_z z}
 *   Raum 2: E_y2 = (jωµ0/k_x2)·A2·e^{−k_x2(x−d)}·e^{−jk_z z}, H_z2 = A2·e^{−k_x2(x−d)}·e^{−jk_z z}
 * `a2` = A2/A1.
 */
export function fieldsTE(x: number, kx1: number, kx2: number, d: number, a2: number) {
  if (x <= d) return { ey: Math.sin(kx1 * x) / kx1, hz: Math.cos(kx1 * x) };
  const e = Math.exp(-kx2 * (x - d));
  return { ey: (-a2 * e) / kx2, hz: a2 * e };
}

/** Momentanwert e_y = Re{E_y·e^{jωt}} mit E_y = −j·ey·e^{−jk_z z} (in Einheiten von ωµ0A1) */
export const eyInstant = (ey: number, kz: number, z: number, wt: number) =>
  instant(mul(c(0, -ey), expj(-kz * z)), wt);

/** Gl. (8.7): −ξ·cot ξ = η  (TE), mit ξ = k_x1 d, η = k_x2 d (S. 162) */
export const etaTE = (xi: number) => -xi / Math.tan(xi);
/** Übung 9, Pkt. 6: η = (ε2/ε1)·ξ·tan ξ  (TM) */
export const etaTM = (xi: number, g: Guide) => (g.er2 / g.er1) * xi * Math.tan(xi);

/** Gl. (8.8): ξ² + η² = ω²µ0 d²(ε1 − ε2) = V² */
export const vParam = (w: number, g: Guide) =>
  w * g.d * Math.sqrt(MU0 * (permittivity(g.er1) - permittivity(g.er2)));
/** Gl. (8.8) nach ω aufgelöst (zum Ziehen am Kreis) */
export const omegaFromV = (V: number, g: Guide) =>
  V / (g.d * Math.sqrt(MU0 * (permittivity(g.er1) - permittivity(g.er2))));

/** S. 162, cut-off (k_x2 = 0): k_x1,m = (2m−1)π/(2d)  →  ξ_c,m = (2m−1)π/2 */
export const xiCutoffTE = (m: number) => ((2 * m - 1) * PI) / 2;
/** Gl. (8.9): ω_c,m = (2m−1)π / (2d·√(ε0µ0(εr1 − εr2))) */
export const omegaC = (m: number, g: Guide) => ((2 * m - 1) * PI) / (2 * g.d * Math.sqrt(EPS0 * MU0 * (g.er1 - g.er2)));

/** TM-Ast m von η = (ε2/ε1)ξ tan ξ beginnt bei η = 0, also bei tan ξ = 0: ξ = (m−1)π (Übung 9) */
export const xiStartTM = (m: number) => (m - 1) * PI;

/** Zahl der Schnittpunkte von Kreis (8.8) mit den TE-Ästen (8.7): Modus m existiert für V > ξ_c,m */
export function countTE(V: number) {
  let m = 0;
  while (m < MAX_MODES && xiCutoffTE(m + 1) < V) m++;
  return m;
}
/** Zahl der Schnittpunkte mit den TM-Ästen (Übung 9) */
export function countTM(V: number) {
  let m = 0;
  while (m < MAX_MODES && xiStartTM(m + 1) < V) m++;
  return m;
}

/** Bisektion: f(lo) < 0 < f(hi) */
function bisect(f: (x: number) => number, lo: number, hi: number) {
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/** Schnittpunkt (8.7) ∩ (8.8) für TE-Modus m: ξ ∈ ((2m−1)π/2, min(mπ, V)) */
export function solveTE(m: number, V: number): { xi: number; eta: number } | null {
  const lo = xiCutoffTE(m);
  if (V <= lo) return null;
  const hi = Math.min(m * PI, V);
  const xi = bisect((x) => etaTE(x) - Math.sqrt(Math.max(0, V * V - x * x)), lo, hi);
  return { xi, eta: Math.sqrt(Math.max(0, V * V - xi * xi)) };
}

/** Schnittpunkt (Übung 9) ∩ (8.8) für TM-Modus m: ξ ∈ ((m−1)π, min((m−1)π + π/2, V)) */
export function solveTM(m: number, V: number, g: Guide): { xi: number; eta: number } | null {
  const lo = xiStartTM(m);
  if (V <= lo) return null;
  const hi = Math.min(lo + PI / 2, V);
  const xi = bisect((x) => etaTM(x, g) - Math.sqrt(Math.max(0, V * V - x * x)), lo, hi);
  return { xi, eta: Math.sqrt(Math.max(0, V * V - xi * xi)) };
}

/** Aus ξ, η: k_x1 = ξ/d, k_x2 = η/d (S. 162) und k_z aus Gl. (8.3) */
function complete(sol: { xi: number; eta: number } | null, w: number, g: Guide): ModeSol | null {
  if (!sol) return null;
  const kx1 = sol.xi / g.d;
  const kx2 = sol.eta / g.d;
  const kz = Math.sqrt(Math.max(0, k1(w, g) ** 2 - kx1 * kx1));
  return { ...sol, kx1, kx2, kz };
}

/** Geführter TE-Modus m bei ω (null unterhalb ω_c,m) */
export const modeTE = (m: number, w: number, g: Guide) => complete(solveTE(m, vParam(w, g)), w, g);
/** Geführter TM-Modus m bei ω (Übung 9) */
export const modeTM = (m: number, w: number, g: Guide) => complete(solveTM(m, vParam(w, g), g), w, g);

/** Alle geführten Moden bei ω */
export function guidedModes(kind: "TE" | "TM", w: number, g: Guide): ModeSol[] {
  const V = vParam(w, g);
  const n = kind === "TE" ? countTE(V) : countTM(V);
  const out: ModeSol[] = [];
  for (let m = 1; m <= n; m++) {
    const s = kind === "TE" ? modeTE(m, w, g) : modeTM(m, w, g);
    if (s) out.push(s);
  }
  return out;
}

/** Startfrequenz (Hz) des Modus m: TE aus Gl. (8.9), TM aus V = (m−1)π mit Gl. (8.8) */
export const startFreq = (kind: "TE" | "TM", m: number, g: Guide) =>
  (kind === "TE" ? omegaC(m, g) : omegaFromV(xiStartTM(m), g)) / (2 * PI);

/** Dispersionskurve k_z(f) des Modus m (Lösung von (8.6) über die graphische Form (8.7)/(8.8)) */
export function dispersionCurve(kind: "TE" | "TM", m: number, g: Guide, fMax: number, n = 220): [number, number][] {
  const f0 = startFreq(kind, m, g);
  if (f0 >= fMax) return [];
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const f = f0 + (fMax - f0) * (i / n) ** 2; // dichter an der Grenzfrequenz (für dω/dk_z)
    const s = kind === "TE" ? modeTE(m, 2 * PI * f, g) : modeTM(m, 2 * PI * f, g);
    if (s) pts.push([f, s.kz]);
    else if (i === 0) pts.push([f, k2(2 * PI * f, g)]); // genau bei ω_c: k_x2 = 0 → k_z = ω√(ε2µ0) (8.4)
  }
  return pts;
}

/**
 * S. 163: v_p = ω/k_z und v_g = dω/dk_z (numerisch, zentrale Differenzen) des TE-Modus m.
 * Rückgabe in Einheiten von c0 = 1/√(ε0µ0).
 */
export function velocityCurves(m: number, g: Guide, fMax: number, n = 300) {
  const c0 = 1 / Math.sqrt(EPS0 * MU0);
  const pts = dispersionCurve("TE", m, g, fMax, n);
  const vp: [number, number][] = [];
  const vg: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const [f, kz] = pts[i];
    vp.push([f, (2 * PI * f) / kz / c0]);
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    if (b[1] !== a[1]) vg.push([f, (2 * PI * (b[0] - a[0])) / (b[1] - a[1]) / c0]);
  }
  return { vp, vg };
}

/** v_p und v_g eines Modus bei einer Frequenz (S. 163), in Einheiten von c0 */
export function velocitiesAt(m: number, f: number, g: Guide) {
  const c0 = 1 / Math.sqrt(EPS0 * MU0);
  const w = 2 * PI * f;
  const s = modeTE(m, w, g);
  if (!s) return null;
  const dw = w * 1e-5;
  const sa = modeTE(m, w - dw, g);
  const sb = modeTE(m, w + dw, g);
  const vg = sa && sb ? (2 * dw) / (sb.kz - sa.kz) / c0 : NaN;
  return { vp: w / s.kz / c0, vg };
}
