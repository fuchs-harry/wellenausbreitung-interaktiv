/** Kleine Darstellungs-Helfer für Kapitel 5 (keine Physik). */
import { C } from "@/lib/complex";
import { fmt, fmtSI } from "@/lib/format";

/** Komplexe Zahl als "a + j b" mit deutschem Dezimalkomma */
export function fmtC(z: C, digits = 3, unit = ""): string {
  const re = fmt(z.re, digits);
  const im = fmt(Math.abs(z.im), digits);
  const sign = z.im < 0 ? "−" : "+";
  return `${re} ${sign} j·${im}${unit ? ` ${unit}` : ""}`;
}

/** Dekaden-Ticks in [a, b], höchstens ~maxCount Stück (jede n-te Dekade). */
export function decadeTicks(a: number, b: number, maxCount = 6): number[] {
  const e0 = Math.ceil(Math.log10(a) - 1e-9);
  const e1 = Math.floor(Math.log10(b) + 1e-9);
  const n = e1 - e0 + 1;
  const step = Math.max(1, Math.ceil(n / maxCount));
  const out: number[] = [];
  for (let e = e0; e <= e1; e += step) out.push(10 ** e);
  return out;
}

/** Frequenz-Tickbeschriftung: "1 kHz", "100 MHz" */
export const fmtHz = (v: number) => fmtSI(v, "Hz", 2);

/** Länge mit SI-Präfix: "29 m", "6,5 µm" */
export const fmtLen = (v: number, digits = 3) => fmtSI(v, "m", digits);

/** Feldamplitude e^{-αz} → Dämpfung in dB: 20·log10(e^{αz}) */
export const dbFromNeperField = (alphaZ: number) => (20 * alphaZ) / Math.LN10;

/** Rundung für selbst berechnete SVG-Koordinaten (vermeidet Hydration-Abweichungen) */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** log-gleichmäßige Abtastung */
export function logGrid(a: number, b: number, n: number): number[] {
  const la = Math.log10(a);
  const lb = Math.log10(b);
  return Array.from({ length: n }, (_, i) => 10 ** (la + ((lb - la) * i) / (n - 1)));
}
