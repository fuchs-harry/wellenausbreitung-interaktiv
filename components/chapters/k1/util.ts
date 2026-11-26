import { fmt, fmtFixed } from "@/lib/format";

/** Round an SVG coordinate to 0,01 px so server and client render identical attributes. */
export const px2 = (v: number) => Math.round(v * 100) / 100;

/** Integer with thin-space grouping as on the slides: 10000 → "10 000". */
export function groupInt(n: number): string {
  const s = Math.round(Math.abs(n)).toString();
  const g = s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s;
  return (n < 0 ? "−" : "") + g;
}

/** Number in German notation; integers ≥ 10 000 grouped, otherwise `fmt`. */
export function fmtNum(v: number, digits = 3): string {
  if (Math.abs(v) >= 1e4 && Math.abs(v) < 1e7 && Math.abs(v - Math.round(v)) < 1e-9) return groupInt(v);
  if (Math.abs(v) >= 1e4 && Math.abs(v) < 1e7) return groupInt(Math.round(v));
  return fmt(v, digits);
}

/** Distance given in metres → "50 cm", "2,5 m", "1 km", "10 000 km". */
export function fmtDist(rM: number, digits = 3): string {
  if (rM < 1) return `${fmt(rM * 100, digits)} cm`;
  if (rM < 1000) return `${fmt(rM, digits)} m`;
  return `${fmtNum(rM / 1000, digits)} km`;
}

/** Tick labels for a log km axis: 0,001 … 10 000. */
export const fmtKmTick = (v: number) => (v >= 1e4 ? groupInt(v) : fmt(v, 2));

/** dB value with fixed decimals, Unicode minus. */
export const fmtDbVal = (db: number, decimals = 1) => `${fmtFixed(db, decimals)} dB`;
