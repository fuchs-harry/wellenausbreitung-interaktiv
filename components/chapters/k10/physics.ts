/**
 * Kapitel 10 · Wellen und Hindernisse — Physik-Funktionen.
 * Quelle: Gesamtfoliensatz 2022/23, S. 182–189 (Folien 129, 130, 61–63), Gl. (10.1)–(10.5).
 * Jede Funktion nennt die Gleichung, die sie umsetzt. Alles andere ist Geometrie zum Zeichnen.
 */

import { C0 } from "@/lib/constants";
import { abs, c, expj, mul, scale, sub, type C } from "@/lib/complex";

/* ------------------------------------------------------------------ Grundgrößen */

// Gl. (3.14): λ = v/f, hier mit v = c0 (Ausbreitung in Luft ≈ Vakuum, Gl. 3.11)
export const wavelength = (f: number) => C0 / f;

// Gl. (3.14): k = 2π/λ
export const wavenumber = (f: number) => (2 * Math.PI) / wavelength(f);

/* ------------------------------------------------------------------ 10.1 Streuung */

/**
 * Gl. (10.1): Γ_rauh = Γ_glatt · exp[−2 (kσ cos Θe)²] = Γ_glatt · e^{−½ (2kσ cos Θe)²}
 * Liefert den „Rayleigh-Rauhigkeitsfaktor" Γ_rauh / Γ_glatt (Folie 129).
 * @param k      Wellenzahl in rad/m
 * @param sigma  Standardabweichung der Oberflächenhöhe in m
 * @param thetaE Einfallswinkel Θe (gegen die Flächennormale, wie in Kap. 4) in rad
 */
export function rayleighFactor(k: number, sigma: number, thetaE: number): number {
  const a = k * sigma * Math.cos(thetaE);
  return Math.exp(-2 * a * a);
}

/** Das Argument kσ cos Θe aus Gl. (10.1). */
export const roughnessArg = (k: number, sigma: number, thetaE: number) => k * sigma * Math.cos(thetaE);

/* ------------------------------------------------------------------ 10.2 Beugung am Schirm */

/*
 * Gl. (10.3): Fresnelintegrale
 *   C(v) = ∫₀ᵛ cos(πt²/2) dt,   S(v) = ∫₀ᵛ sin(πt²/2) dt
 * Numerische Integration der Definition: 5-Punkt-Gauß-Legendre auf Teilintervallen der
 * Breite DT (kumulative Tabelle für t ≥ 0, Rest bis v exakt nachintegriert).
 * Für v < 0 läuft das Integral von 0 rückwärts; da der Integrand in t gerade ist,
 * gilt dann C(−v) = −C(v), S(−v) = −S(v).
 */
const GL_X = [-0.906179845938664, -0.5384693101056831, 0, 0.5384693101056831, 0.906179845938664];
const GL_W = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
const DT = 0.01;
const TMAX = 20;
const NTAB = Math.round(TMAX / DT);

/** ∫_a^b [cos(πt²/2), sin(πt²/2)] dt mit Gauß-Legendre (Teil von Gl. 10.3). */
function integrateGL(a: number, b: number): [number, number] {
  const m = 0.5 * (a + b);
  const hw = 0.5 * (b - a);
  let sc = 0;
  let ss = 0;
  for (let i = 0; i < 5; i++) {
    const t = m + hw * GL_X[i];
    const ph = 0.5 * Math.PI * t * t;
    sc += GL_W[i] * Math.cos(ph);
    ss += GL_W[i] * Math.sin(ph);
  }
  return [sc * hw, ss * hw];
}

let tabC: Float64Array | null = null;
let tabS: Float64Array | null = null;
function ensureTable() {
  if (tabC && tabS) return;
  const tc = new Float64Array(NTAB + 1);
  const ts = new Float64Array(NTAB + 1);
  for (let i = 0; i < NTAB; i++) {
    const [dc, ds] = integrateGL(i * DT, (i + 1) * DT);
    tc[i + 1] = tc[i] + dc;
    ts[i + 1] = ts[i] + ds;
  }
  tabC = tc;
  tabS = ts;
}

// Gl. (10.3): Fresnelintegrale C(v), S(v) (numerisch integriert)
export function fresnelCS(v: number): { C: number; S: number } {
  ensureTable();
  const a = Math.abs(v);
  const sgn = v < 0 ? -1 : 1;
  let Cv: number;
  let Sv: number;
  if (a <= TMAX) {
    const i = Math.min(NTAB, Math.floor(a / DT));
    const [dc, ds] = a > i * DT ? integrateGL(i * DT, a) : [0, 0];
    Cv = tabC![i] + dc;
    Sv = tabS![i] + ds;
  } else {
    // außerhalb der Tabelle: weiter in Schritten DT integrieren (in den Figuren nicht erreicht)
    Cv = tabC![NTAB];
    Sv = tabS![NTAB];
    for (let t = TMAX; t < a; t += DT) {
      const [dc, ds] = integrateGL(t, Math.min(a, t + DT));
      Cv += dc;
      Sv += ds;
    }
  }
  return { C: sgn * Cv, S: sgn * Sv };
}

// Gl. (10.2): E/E0 = 1/2 − exp(−jπ/4) [C(v) + jS(v)] / √2
export function knifeEdgeE(v: number): C {
  const { C: Cv, S: Sv } = fresnelCS(v);
  return sub(c(0.5), scale(mul(expj(-Math.PI / 4), c(Cv, Sv)), 1 / Math.SQRT2));
}

// Gl. (10.2) in dB: 20 log |E/E0|  (Ordinate des Diagramms auf Folie 130)
export const knifeEdgeDb = (v: number) => 20 * Math.log10(abs(knifeEdgeE(v)));

/**
 * Gl. (10.4): v = h · √( 2/λ · (1/d_s + 1/d_e) )
 * h: Höhe der Schirmkante über der Sichtverbindung Sender–Empfänger (h > 0: Kante verdeckt die
 * Sichtlinie; mit dieser Zählrichtung liefert Gl. (10.2) für v > 0 den Schatten).
 */
export function fresnelV(h: number, lambda: number, ds: number, de: number): number {
  return h * Math.sqrt((2 / lambda) * (1 / ds + 1 / de));
}

/**
 * Beugungsbild hinter dem Schirm: Gl. (10.4) + (10.2) für einen Aufpunkt P = (x, y).
 * Geometrie: Sender bei (−d_s, 0), Schirm in der Ebene x = 0 mit Kante bei y = hEdge, Aufpunkt
 * im Abstand d_e = x hinter dem Schirm. Die Sichtlinie Sender→P schneidet die Schirmebene in der
 * Höhe y·d_s/(d_s + x); h in Gl. (10.4) ist die Kantenhöhe über diesem Punkt.
 */
export function shadowV(x: number, y: number, hEdge: number, ds: number, lambda: number): number {
  const hLos = (y * ds) / (ds + x);
  return fresnelV(hEdge - hLos, lambda, ds, x);
}

/* ------------------------------------------------------------------ 10.3 Fresnelzonen */

// Gl. (10.5): r ≐ √(dλ/4)  (Radius des 1. Fresnel-Ellipsoids in der Streckenmitte, näherungsweise)
export const fresnelRadius = (d: number, lambda: number) => Math.sqrt((d * lambda) / 4);

/**
 * Freiraum h (Folie 63: von der Sichtlinie nach UNTEN zur Hindernisspitze gezählt, h > 0 = frei),
 * Hindernis in der Streckenmitte (d_s = d_e = d/2). In Gl. (10.4) zählt h nach oben, daher −h:
 *   v = −h · √(2/λ · (1/(d/2) + 1/(d/2)))   (Gl. (10.4) eingesetzt, numerisch ausgewertet)
 */
export const clearanceV = (h: number, d: number, lambda: number) => fresnelV(-h, lambda, d / 2, d / 2);

/**
 * Geometrie (Folie 61/62): Umweg Δd = |SP| + |PE| − d über einen Punkt P, der im Abstand x vom
 * Sender um y neben der Sichtlinie liegt. Rand der 1. Fresnelzone: Δd = λ/2.
 */
export function detour(x: number, y: number, d: number): number {
  return Math.hypot(x, y) + Math.hypot(d - x, y) - d;
}

/**
 * Geometrie zum Zeichnen des 1. Fresnel-Ellipsoids: Ort aller Punkte mit |SP| + |PE| = d + λ/2
 * (Ellipse mit den Brennpunkten S und E). Gibt den Abstand von der Sichtlinie bei x zurück.
 */
export function ellipsoidHalfWidth(x: number, d: number, lambda: number): number {
  const a = (d + lambda / 2) / 2;
  const cc = d / 2;
  const b = Math.sqrt(a * a - cc * cc);
  const u = (x - d / 2) / a;
  return u * u >= 1 ? 0 : b * Math.sqrt(1 - u * u);
}
