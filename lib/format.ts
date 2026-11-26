/**
 * Number formatting in German notation (decimal comma), matching the Skriptum.
 * Locale is fixed so server and client render identical strings.
 */

const cache = new Map<string, Intl.NumberFormat>();
function nf(opts: Intl.NumberFormatOptions) {
  const key = JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat("de-DE", opts);
    cache.set(key, f);
  }
  return f;
}

/** Significant-digit format: fmt(0.0123) → "0,0123" */
export function fmt(v: number, digits = 3): string {
  if (!isFinite(v)) return v > 0 ? "∞" : v < 0 ? "−∞" : "–";
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-3) return fmtExp(v, digits);
  return nf({ maximumSignificantDigits: digits, useGrouping: false }).format(v).replace("-", "−");
}

/** Fixed decimals: fmtFixed(3.14159, 2) → "3,14" */
export function fmtFixed(v: number, decimals = 2): string {
  if (!isFinite(v)) return v > 0 ? "∞" : v < 0 ? "−∞" : "–";
  return nf({ minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false })
    .format(v)
    .replace("-", "−");
}

/** Scientific: fmtExp(2.9979e8) → "3,00·10⁸" */
export function fmtExp(v: number, digits = 3): string {
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / 10 ** e;
  const mant = nf({ maximumSignificantDigits: digits, useGrouping: false }).format(m).replace("-", "−");
  return `${mant}·10${superscript(e)}`;
}

const SUP: Record<string, string> = {
  "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
};
export const superscript = (n: number) => String(n).split("").map((ch) => SUP[ch] ?? ch).join("");

const PREFIXES: [number, string][] = [
  [1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"],
];

/** SI prefix: fmtSI(2.4e9, "Hz") → "2,4 GHz" */
export function fmtSI(v: number, unit: string, digits = 3): string {
  if (!isFinite(v)) return `${fmt(v)} ${unit}`;
  if (v === 0) return `0 ${unit}`;
  const a = Math.abs(v);
  for (const [f, p] of PREFIXES) {
    if (a >= f * 0.9995) return `${fmt(v / f, digits)} ${p}${unit}`;
  }
  return `${fmtExp(v, digits)} ${unit}`;
}

export const fmtDeg = (deg: number, decimals = 1) => `${fmtFixed(deg, decimals)}°`;
export const fmtDb = (db: number, decimals = 1) => `${fmtFixed(db, decimals)} dB`;
