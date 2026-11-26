/**
 * Physical constants — values exactly as given in the Skriptum / lecture slides.
 *   ε0 = 8,854·10⁻¹² As/(Vm)            (Kapitel 2 Folie)
 *   c0 = 2,997 924 580·10⁸ m/s           (Gl. 3.11, Vakuum)
 *   η0 = √(µ0/ε0) ≈ 120π Ω ≈ 377 Ω       (Kapitel 3.1)
 * µ0 follows from c0 = 1/√(ε0 µ0).
 */
export const EPS0 = 8.854e-12;
export const C0 = 2.99792458e8;
export const MU0 = 1 / (C0 * C0 * EPS0);
export const ETA0 = Math.sqrt(MU0 / EPS0);
/** The Skriptum's rounded value 120π Ω */
export const ETA0_120PI = 120 * Math.PI;

/** Conductivities from the Kapitel-2 slide (bei 300 K), in S/m */
export const SIGMA = {
  Cu: 59.1e6,
  Ag: 61.4e6,
  Au: 44e6,
  Al: 36.6e6,
} as const;
