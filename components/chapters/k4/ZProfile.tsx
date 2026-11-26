"use client";

import { Plot } from "@/components/viz/Plot";
import { fmt } from "@/lib/format";

/**
 * Amplituden-Profil |F(z)| neben einer FieldMapZ: z läuft wie im Feldbild nach unten
 * (die y-Achse des Plots ist −z, die Beschriftung zeigt z).
 */
export function ZProfile({
  zDomain,
  curves,
  xMax,
  xLabel,
  zLabel,
  height,
  marks = [],
  ariaLabel,
}: {
  zDomain: [number, number];
  curves: { f: (z: number) => number; color: string; label: string; dash?: string }[];
  xMax: number;
  xLabel: string;
  zLabel: string;
  height: number;
  /** horizontal reference lines at these z values (e.g. the interface z = 0) */
  marks?: number[];
  ariaLabel?: string;
}) {
  const N = 320;
  const series = curves.map((cv) => ({
    points: Array.from({ length: N }, (_, i) => {
      const z = zDomain[0] + (i / (N - 1)) * (zDomain[1] - zDomain[0]);
      return [cv.f(z), -z] as [number, number];
    }),
    color: cv.color,
    label: cv.label,
    dash: cv.dash,
  }));
  return (
    <Plot
      height={height}
      hover={false}
      legend={false}
      ariaLabel={ariaLabel}
      x={{ domain: [0, xMax], label: xLabel }}
      y={{ domain: [-zDomain[1], -zDomain[0]], label: zLabel, tickFormat: (v) => fmt(-v, 3) }}
      series={series}
      hlines={marks.map((m) => ({ at: -m, color: "var(--fg-2)", dash: "5 4" }))}
      margin={{ top: 10, bottom: 42, right: 12, left: 50 }}
    />
  );
}
