/** Round SVG/canvas coordinates to 0,01 px (stable server/client markup). */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Länge lesbar in cm / m / km. */
export function lenLabel(m: number, fmt: (v: number, d?: number) => string): string {
  const a = Math.abs(m);
  if (a < 1) return `${fmt(m * 100, 3)} cm`;
  if (a < 1000) return `${fmt(m, 3)} m`;
  return `${fmt(m / 1000, 3)} km`;
}
