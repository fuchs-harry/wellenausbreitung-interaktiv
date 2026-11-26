/**
 * Auszug aus dem Kabeldatenblatt im Skriptum (Gesamtfoliensatz S. 140 „RG-Kabel“ und S. 141):
 * Impedanz, Kapazitätsbelag, Ø Innenleiter, Ø Dielektrikum (= Innen-Ø des Außenleiters), Material.
 * Nur Koaxialkabel (keine Twinax-Zeilen). Zeilen von S. 140 und S. 141 gehören positionsgleich zusammen.
 */
export type Cable = {
  id: string;
  name: string;
  /** Impedanz laut Datenblatt, als Text mit Toleranz */
  z: string;
  /** Kapazität in pF/m */
  cpF: number;
  /** Ø Innenleiter in mm */
  di: number;
  /** Ø Dielektrikum in mm */
  dd: number;
  dielectric: string;
};

export const CABLES: Cable[] = [
  { id: "rg58", name: "RG-58 C/U", z: "50 ± 2 Ω", cpF: 106, di: 0.9, dd: 2.95, dielectric: "PE" },
  { id: "rg142", name: "RG-142 B/U", z: "50 ± 2 Ω", cpF: 96, di: 0.94, dd: 2.95, dielectric: "PTFE" },
  { id: "rg177", name: "RG-177/U", z: "50 ± 2 Ω", cpF: 106, di: 4.95, dd: 17.27, dielectric: "PE" },
  { id: "rg59", name: "RG-59 B/U", z: "75 ± 3 Ω", cpF: 67, di: 0.57, dd: 3.71, dielectric: "PE" },
  { id: "rg62", name: "RG-62 A/U", z: "93 ± 5 Ω", cpF: 44, di: 0.64, dd: 3.71, dielectric: "ASP" },
  { id: "rg114", name: "RG-114 A/U", z: "185 ± 10 Ω", cpF: 22, di: 0.18, dd: 7.24, dielectric: "ASP" },
];
