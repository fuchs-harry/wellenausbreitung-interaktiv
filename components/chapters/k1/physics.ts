/**
 * Kapitel 1 — Einleitung: Pegel (dB, Neper) und Dämpfungsvergleich Leitung ↔ Freiraum.
 *
 * Alle Formeln stammen aus dem Foliensatz Kapitel 1, WS 2026/27 (Seitenzahl = "Folie N")
 * bzw. aus dem Fragenkatalog, Theoriefragen 1–2 ("FK 1", "FK 2").
 * Die Kapitel-1-Formeln haben im Skriptum keine Gleichungsnummern.
 */

/* ------------------------------------------------------------------ Pegel */

// Folie 11: Dezibel = 10 log10(P/P_ref)   (Symbol dB)
export const dbFromRatio = (ratio: number) => 10 * Math.log10(ratio);

// Folie 11: Umkehrung der Dezibel-Definition, P/P_ref = 10^(L/10)
export const ratioFromDb = (db: number) => 10 ** (db / 10);

// Folie 11: Pseudo-Einheit Bel = log10(P/P_ref)   (Symbol B)
export const belFromRatio = (ratio: number) => Math.log10(ratio);

// Folie 20: Neper = ln(P/P_ref)   (Symbol Np) — natürlicher Logarithmus des Leistungsverhältnisses
export const neperFromRatio = (ratio: number) => Math.log(ratio);

// Folie 20: Umkehrung, P/P_ref = e^L
export const ratioFromNeper = (np: number) => Math.exp(np);

// Folie 20: "Pegel in Neper und Pegel in Dezibel sind zueinander direkt proportional".
// Faktor folgt nur aus den beiden Definitionen (Folie 11 und Folie 20):
//   L_dB = 10·log10(x) = 10·ln(x)/ln(10) = (10/ln 10)·L_Np
export const DB_PER_NEPER = 10 / Math.LN10; // ≈ 4,343 dB pro Np
export const NEPER_PER_DB = Math.LN10 / 10; // ≈ 0,2303 Np pro dB

// Folie 11: log10(2) = 0,30103… → 10·log10(2) = 3,0103 dB ≈ 3,0 dB ("sehr gute Approx")
export const DB_OF_2_EXACT = 10 * Math.log10(2);
// Folie 11: 10·log10(10) = 10,0 dB (exakt)
export const DB_OF_10 = 10;

/* -------------------------------------------- Kopfrechenübung (Folien 12–19) */

/** Ein Kopfrechen-Schritt: ±3 dB (≙ ×2 bzw. ÷2) oder ±10 dB (≙ ×10 bzw. ÷10). */
export type Step = 3 | -3 | 10 | -10;

// Folie 12: "Pegel werden addiert ⇔ Verhältnisse multipliziert", mit 3 dB ≙ 2 und 10 dB ≙ 10.
// Pegel einer Schrittfolge (in der Kopfrechen-Näherung, 3 dB statt 3,0103 dB):
export const stepsLevelDb = (steps: Step[]) => steps.reduce((s, x) => s + x, 0);

// Folie 12: zugehöriges Verhältnis = Produkt der Einzelverhältnisse (×2, ÷2, ×10, ÷10)
export function stepsRatio(steps: Step[]): number {
  let r = 1;
  for (const s of steps) {
    if (s === 3) r *= 2;
    else if (s === -3) r /= 2;
    else if (s === 10) r *= 10;
    else r /= 10;
  }
  return r;
}

/** Zeilen der Kopfrechen-Tabelle, wie auf Folie 19 (Weg und Ergebnis der Folie). */
export type KopfRow = { db: number; path: string; result: string; steps: Step[]; alt?: { result: string; steps: Step[] } };

// Folien 13–19 (Endstand Folie 19)
export const KOPF_ROWS: KopfRow[] = [
  { db: 0, path: "", result: "1", steps: [] },
  { db: 1, path: "4 dB − 3 dB", result: "5/4 = 1,25", steps: [10, -3, -3, -3] },
  {
    db: 2,
    path: "12 dB − 10 dB",
    result: "16/10 = 1,6",
    steps: [3, 3, 3, 3, -10],
    // Folie 17: "oder ungefähr 25/16" (= 1 dB + 1 dB)
    alt: { result: "25/16", steps: [10, -3, -3, -3, 10, -3, -3, -3] },
  },
  { db: 3, path: "", result: "2", steps: [3] },
  { db: 4, path: "7 dB − 3 dB", result: "5/2 = 2,5", steps: [10, -3, -3] },
  { db: 5, path: "2 dB + 3 dB", result: "3,2", steps: [3, 3, 3, 3, -10, 3] },
  { db: 6, path: "3 dB + 3 dB", result: "4", steps: [3, 3] },
  { db: 7, path: "10 dB − 3 dB", result: "5", steps: [10, -3] },
  { db: 8, path: "5 dB + 3 dB", result: "6,4", steps: [3, 3, 3, 3, -10, 3, 3] },
  { db: 9, path: "6 dB + 3 dB", result: "8", steps: [3, 3, 3] },
  { db: 10, path: "", result: "10", steps: [10] },
];

/* --------------------------------- Dämpfungsvergleich Leitung ↔ Freiraum */

// Folie 10 (handschriftlich): Verhältnis a[dB] = 10 log(P_aus/P_ein); Dämpfung = −a (positiv)
export const levelRatioDb = (pAus: number, pEin: number) => 10 * Math.log10(pAus / pEin);

// Folie 10: Glasfaser α = 0,2 dB/km
export const ALPHA_GLASFASER = 0.2; // dB/km

// Folie 10, Tabelle Spalte "Glasfaserdämpfung α r" (in dB); FK 2: doppelte Länge ⇒ doppelte Dämpfung in dB
export const fiberLossDb = (rKm: number, alphaDbPerKm = ALPHA_GLASFASER) => alphaDbPerKm * rKm;

// Folie 10: Fläche der Kugel um den Isotropstrahler, 4πr² (r in m → m²)
export const sphereArea = (rM: number) => 4 * Math.PI * rM * rM;

// Folie 10: Anteil der Sendeleistung, den eine Fläche von 1 m² im Abstand r auffängt: 1 m²/(4πr²)
export const capturedFraction = (rM: number, apertureM2 = 1) => apertureM2 / sphereArea(rM);

// Folie 10, Tabelle Spalte "Freiraumdämpfung −10 log(1 m²/4πr²)" (in dB)
export const freeSpaceLossDb = (rM: number) => -10 * Math.log10(capturedFraction(rM));

// Folie 21 ("relative signal power versus propagation distance"): die Freiraumkurve ist auf
// 0 dB bei r = 1 m bezogen, d.h. Folie-10-Ausdruck geteilt durch seinen Wert bei 1 m:
//   (1 m²/4πr²)/(1 m²/4π·(1 m)²) = (1 m/r)²   — vgl. FK 1: P_e/P_s ∝ 1/r²
export const freeSpaceLossDbRef1m = (rM: number) => -10 * Math.log10((1 / rM) ** 2);

export type FreeRef = "tabelle" | "diagramm";
export const freeLoss = (rM: number, ref: FreeRef) => (ref === "tabelle" ? freeSpaceLossDb(rM) : freeSpaceLossDbRef1m(rM));

/**
 * Entfernung (in km), bei der Glasfaser- und Freiraumdämpfung gleich groß sind.
 * Numerische Nullstellensuche (Bisektion in log r) von α·r − Freiraumdämpfung(r) = 0,
 * beide Terme nach Folie 10 bzw. Folie 21. Für r > r× ist die Glasfaserdämpfung größer.
 */
export function crossoverKm(ref: FreeRef, alphaDbPerKm = ALPHA_GLASFASER): number {
  const g = (rKm: number) => fiberLossDb(rKm, alphaDbPerKm) - freeLoss(rKm * 1000, ref);
  let lo = Math.log10(1); // 1 km: Freiraum klar schlechter (g < 0)
  let hi = Math.log10(1e6);
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (g(10 ** mid) < 0) lo = mid;
    else hi = mid;
  }
  return 10 ** (0.5 * (lo + hi));
}

// Folie 10, Tabelle (gerundete Werte der Folie)
export const TABLE_ROWS: { rKm: number; fiber: string; free: string }[] = [
  { rKm: 1, fiber: "0,2 dB", free: "71 dB" },
  { rKm: 10, fiber: "2 dB", free: "91 dB" },
  { rKm: 100, fiber: "20 dB", free: "111 dB" },
  { rKm: 1000, fiber: "200 dB", free: "131 dB" },
  { rKm: 10000, fiber: "2000 dB", free: "151 dB" },
];

/* ------------------------------------------------ Zeichenhilfe (keine Physik) */

/**
 * N nahezu gleichmäßig verteilte Richtungen auf der Einheitskugel (Fibonacci-Gitter).
 * Nur zum Zeichnen: jeder Punkt steht für denselben Anteil 1/N der isotrop abgestrahlten Leistung.
 */
export function fibonacciSphere(n: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rr = Math.sqrt(1 - y * y);
    const th = ga * i;
    pts.push([Math.cos(th) * rr, y, Math.sin(th) * rr]);
  }
  return pts;
}

/**
 * Halber Öffnungswinkel einer Kugelkappe mit Fläche A auf einer Kugel vom Radius r
 * (reine Geometrie, nur zum Zeichnen der 1-m²-Fläche): A = 2πr²(1 − cos θ).
 */
export function capHalfAngle(rM: number, apertureM2 = 1): number {
  const c = 1 - apertureM2 / (2 * Math.PI * rM * rM);
  return Math.acos(Math.max(-1, Math.min(1, c)));
}
