/**
 * Kapitel 12 – Richtfunk, Pegelplan und Radar.
 *
 * Quellen: Gesamtfoliensatz 2022/23, S. 246–273, Gl. (12.1)–(12.18);
 * Übungsskriptum Bsp. 21 (Mond), 22 (Retroreflektor), 26 (Flughafenradar);
 * Fragenkatalog Fr. 47 (Gewinn ↔ wirksame Fläche mit Flächenwirkungsgrad w).
 *
 * Konvention: Leistungen in W, Pegel in dBW (dBm = dBW + 30), Gewinne/Dämpfungen
 * linear (Verhältnis) bzw. in dB. Verluste L werden positiv angegeben.
 */
import { C0 } from "@/lib/constants";

/* ------------------------------------------------------------------ Konstanten */

/** Boltzmann-Konstante k_B = 1,38065·10⁻²³ J/K (S. 248, bei Gl. 12.12) */
export const KB = 1.38065e-23;
/** Standardisierte Bezugstemperatur T = 290 K (S. 248, bei Gl. 12.13) */
export const T_REF = 290;

/* ------------------------------------------------------------------ Hilfen */

/** Wellenlänge im Freiraum λ = c0/f (JWST-Folie: „25,9 GHz bzw. Wellenlänge 12 mm“) */
export const lambdaOf = (f: number) => C0 / f;

/** Verhältnis → dB (10·log) */
export const toDb = (x: number) => 10 * Math.log10(x);
/** dB → Verhältnis */
export const fromDb = (db: number) => 10 ** (db / 10);
/** Leistung in W → dBW */
export const wToDbw = (p: number) => 10 * Math.log10(p);
/** dBW → W */
export const dbwToW = (dbw: number) => 10 ** (dbw / 10);
/** dBW → dBm */
export const dbwToDbm = (dbw: number) => dbw + 30;

/* ------------------------------------------------------------------ 12.1 Richtfunk */

/** Gl. (12.1): Strahlungsdichte eines isotropen Senders T_e,iso = P_s / (4π d²) in W/m² */
export const teIso = (ps: number, d: number) => ps / (4 * Math.PI * d * d);

/** Gl. (12.2): Strahlungsdichte am Empfänger T_e = P_s G_s / (4π d²) in W/m² */
export const te = (ps: number, gs: number, d: number) => (ps * gs) / (4 * Math.PI * d * d);

/** Gl. (12.3)/(12.4): P_e = T_e A_e = P_s G_s A_e / (4π d²) */
export const peGainArea = (ps: number, gs: number, ae: number, d: number) => te(ps, gs, d) * ae;

/** Gl. (12.5): wirksame Fläche A_e = λ²/(4π) · G */
export const aeFromGain = (g: number, lambda: number) => ((lambda * lambda) / (4 * Math.PI)) * g;

/** Gl. (12.5) nach G aufgelöst: G = 4π A_e / λ² */
export const gainFromAe = (ae: number, lambda: number) => (4 * Math.PI * ae) / (lambda * lambda);

/**
 * Wirksame Fläche eines Parabolspiegels A_e = (D²π/4) · w
 * (Übung Bsp. 21; mit Gl. 12.5 folgt G = 4π/λ² · A · w, Fragenkatalog Fr. 47).
 */
export const dishAe = (diameter: number, w: number) => ((diameter * diameter * Math.PI) / 4) * w;

/** Gl. (12.6): P_e = P_s (λ/(4π d))² G_s G_e  (feste Gewinne) */
export const peFixedGains = (ps: number, gs: number, ge: number, lambda: number, d: number) =>
  ps * (lambda / (4 * Math.PI * d)) ** 2 * gs * ge;

/** Gl. (12.7): P_e = P_s (1/(λ d))² A_s A_e  (feste wirksame Flächen) */
export const peFixedAreas = (ps: number, as: number, ae: number, lambda: number, d: number) =>
  ps * (1 / (lambda * d)) ** 2 * as * ae;

/* ------------------------------------------------------------------ 12.2 Streckendämpfung */

/** Gl. (12.8): Streckendämpfung L = 10 log(P_s/P_e) in dB */
export const lossDb = (ps: number, pe: number) => 10 * Math.log10(ps / pe);

/** Gl. (12.10): Grundstreckendämpfung L_ISO = −20 log(λ/(4π d)) in dB */
export const lIso = (lambda: number, d: number) => -20 * Math.log10(lambda / (4 * Math.PI * d));

/** Gl. (12.9): P_e[dBW] = P_s[dBW] + G_s[dB] − L_ISO[dB] + G_e[dB] */
export const peDbw = (psDbw: number, gsDb: number, lIsoDb: number, geDb: number) => psDbw + gsDb - lIsoDb + geDb;

/** S. 247: P_e,min[dBW] = SNR_min[dB] + P_n[dBW] */
export const peMinDbw = (snrMinDb: number, pnDbw: number) => snrMinDb + pnDbw;

/** Gl. (12.11): Systemwert L_sys = 10 log(P_s/P_n) = L[dB] + SNR_min[dB] */
export const lSys = (lDb: number, snrMinDb: number) => lDb + snrMinDb;

/* ------------------------------------------------------------------ Rauschen */

/** Gl. (12.12): thermische Rauschleistung P_n = k_B T B in W (auch mit T = T_ä, S. 248) */
export const pnThermal = (T: number, B: number) => KB * T * B;

/** Gl. (12.13): P_n = k_B · 290 K · B · F  (F linear) */
export const pnNoiseFigure = (B: number, F: number) => KB * T_REF * B * F;

/** Rauschleistungsdichte k_B T in dBW/Hz (Gl. 12.12 in dB; 290 K → −204 dBW/Hz = −174 dBm/Hz) */
export const kTDbwHz = (T: number) => toDb(KB * T);

/**
 * Gl. (12.14) in dBW-Form (handschriftlich S. 248):
 * P_n[dBW] = k_B T [dBW/Hz] + B[dBHz] + F[dB]
 */
export const pnDbw = (T: number, B: number, fDb: number) => kTDbwHz(T) + toDb(B) + fDb;

/* ------------------------------------------------------------------ 12.3 Pegelplan */

export type PegelInput = {
  /** Sendeleistung in dBW (nur Modus „SNR gesucht“) */
  psDbw: number;
  /** Signal-zu-Rauschverhältnis in dB (nur Modus „P_s gesucht“) */
  snrDb: number;
  lvs: number; // Sendeverluste L_v,s in dB
  gs: number; // Sendeantennengewinn G_s in dBi
  liso: number; // Ausbreitungsdämpfung L_ISO in dB
  la: number; // atmosphärische Absorption L_a in dB (JWST)
  ge: number; // Empfangsantennengewinn G_e in dBi
  lve: number; // Empfangsverluste L_v,e in dB
  fDb: number; // Rauschzahl F in dB
  B: number; // Bandbreite in Hz
  T: number; // (äquivalente) Rauschtemperatur in K
};

export type PegelResult = {
  /** Pegel der linken Kette in dBW: [P_s, nach L_v,s, EIRP, nach L_ISO+L_a, nach G_e, P_e] */
  chain: number[];
  ps: number;
  eirp: number;
  pe: number;
  /** k_B T in dBW/Hz */
  kT: number;
  /** B in dBHz */
  bDb: number;
  /** k_B T + B in dBW */
  kTB: number;
  pn: number;
  snr: number;
  /** Gl. (12.8) in dB: P_s − P_e */
  L: number;
  /** Gl. (12.11) in dB: P_s − P_n */
  Lsys: number;
};

/**
 * Pegelplan (Abb. 12.2): linke Kette nach Gl. (12.9) erweitert um Verluste,
 * rechte Kette nach Gl. (12.12)/(12.14), SNR = P_e − P_n.
 * mode "ps": P_s gesucht aus SNR_min (P_e,min = SNR_min + P_n, S. 247);
 * mode "snr": SNR aus gegebenem P_s.
 */
export function pegelplan(inp: PegelInput, mode: "ps" | "snr"): PegelResult {
  const kT = kTDbwHz(inp.T);
  const bDb = toDb(inp.B);
  const kTB = kT + bDb;
  const pn = kTB + inp.fDb;

  let ps: number;
  let pe: number;
  if (mode === "ps") {
    pe = peMinDbw(inp.snrDb, pn);
    ps = pe + inp.lve - inp.ge + inp.liso + inp.la - inp.gs + inp.lvs;
  } else {
    ps = inp.psDbw;
    pe = ps - inp.lvs + inp.gs - inp.liso - inp.la + inp.ge - inp.lve;
  }
  const c1 = ps - inp.lvs;
  const eirp = c1 + inp.gs;
  const c3 = eirp - inp.liso - inp.la;
  const c4 = c3 + inp.ge;
  const snr = pe - pn;
  const L = ps - pe;
  return { chain: [ps, c1, eirp, c3, c4, pe], ps, eirp, pe, kT, bDb, kTB, pn, snr, L, Lsys: lSys(L, snr) };
}

/* ------------------------------------------------------------------ 12.4 Radar */

/** Gl. (12.15): Strahlungsdichte am Radarziel T_i = P_s G_s / (4π d²) */
export const ti = (ps: number, gs: number, d: number) => (ps * gs) / (4 * Math.PI * d * d);

/** Gl. (12.16): P_e = T_i σ/(4π d²) · A_e = P_s G_s σ/(4π d²)² · λ²/(4π) · G_e */
export const peRadar = (ps: number, gs: number, ge: number, sigma: number, lambda: number, d: number) =>
  ((ps * gs * sigma) / (4 * Math.PI * d * d) ** 2) * ((lambda * lambda) / (4 * Math.PI)) * ge;

/** Gl. (12.17): P_e/P_s = σ G_s² (λ/(4π))² · 1/(4π d⁴)  (monostatisch, G_e = G_s) */
export const radarRatio = (sigma: number, gs: number, lambda: number, d: number) =>
  sigma * gs * gs * (lambda / (4 * Math.PI)) ** 2 * (1 / (4 * Math.PI * d ** 4));

/** Gl. (12.17) nach d aufgelöst: Entfernung, bei der P_e/P_s = ratio gilt */
export const radarRangeFor = (ratio: number, sigma: number, gs: number, lambda: number) =>
  ((sigma * gs * gs * (lambda / (4 * Math.PI)) ** 2) / (4 * Math.PI * ratio)) ** 0.25;

/** Gl. (12.18): Rückstreuquerschnitt eines „Katzenauges“ σ = A G = 4π A²/λ² */
export const sigmaRetro = (A: number, lambda: number) => (4 * Math.PI * A * A) / (lambda * lambda);

/** Übung Bsp. 21: Rückstreuquerschnitt des Mondes σ = (D_M² π/4) · r */
export const sigmaMoon = (dMoon: number, r: number) => ((dMoon * dMoon * Math.PI) / 4) * r;
