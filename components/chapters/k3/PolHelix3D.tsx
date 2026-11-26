"use client";

import { Scene3D, Vec3, View3D } from "@/components/viz/Scene3D";
import { polarizedField } from "./physics";

const ZW = 4; // world length for 2 λ
const KW = (2 * Math.PI) / (ZW / 2); // k in world units (λ = ZW/2)

/**
 * Raumkurve der Feldvektorspitzen e(z, t) entlang z (S. 31, Abb. 3.6).
 * World mapping W(x, y, z) = (−y, x, z) is a proper rotation about z, chosen so that with up="x" the view
 * along +z shows x to the right and y downward, exactly like the 2D panel (Skriptum Abb. 3.4).
 */
const W = (x: number, y: number, z: number): Vec3 => [-y, x, z];

export function PolHelix3D({ E1, E2, psi, wt, view, height = 300 }: { E1: number; E2: number; psi: number; wt: number; view: View3D; height?: number }) {
  return (
    <Scene3D
      height={height}
      up="x"
      extent={2.5}
      center={W(0, 0, 1.7)}
      initialView={view}
      ariaLabel="Momentaufnahme der Feldvektoren entlang z: bei elliptischer bzw. zirkularer Polarisation bilden die Vektorspitzen eine Schraube im Raum."
      draw={(g) => {
        const N = 200;
        const tip: Vec3[] = [];
        for (let i = 0; i <= N; i++) {
          const zw = (ZW * i) / N;
          const [ex, ey] = polarizedField(E1, E2, psi, wt - KW * zw); // S. 28: phase ωt − kz
          tip.push(W(ex, ey, zw));
        }
        // axes: x right, y down (as in 2D panel), z into the screen
        g.line(W(0, 0, -0.3), W(0, 0, ZW + 0.5), { color: g.colors.axis, width: 1 });
        g.arrow(W(0, 0, 0), W(1.3, 0, 0), { color: g.colors.axis, width: 1, head: 6 });
        g.arrow(W(0, 0, 0), W(0, 1.3, 0), { color: g.colors.axis, width: 1, head: 6 });
        g.text(W(1.48, 0, 0), "x", { color: g.colors.fg2, size: 12 });
        g.text(W(0, 1.48, 0), "y", { color: g.colors.fg2, size: 12 });
        g.text(W(0.18, 0, ZW + 0.7), "z", { color: g.colors.fg2, size: 12 });
        // stems
        for (let i = 0; i <= 48; i++) {
          const zw = (ZW * i) / 48;
          const [ex, ey] = polarizedField(E1, E2, psi, wt - KW * zw);
          g.line(W(0, 0, zw), W(ex, ey, zw), { color: g.colors.e, width: 1, alpha: 0.35 });
        }
        g.polyline(tip, { color: g.colors.e, width: 2.25 });
        // trace ellipse at z = 0 and current vector there
        const ell: Vec3[] = [];
        for (let i = 0; i <= 120; i++) {
          const [x, y] = polarizedField(E1, E2, psi, (2 * Math.PI * i) / 120);
          ell.push(W(x, y, 0));
        }
        g.polyline(ell, { color: g.colors.fg3, width: 1, dash: [4, 4] });
        const [x0, y0] = polarizedField(E1, E2, psi, wt);
        g.arrow(W(0, 0, 0), W(x0, y0, 0), { color: g.colors.e, width: 3, head: 10 });
        g.text(W(x0 * 1.2, y0 * 1.2, -0.15), "z = 0", { color: g.colors.fg2, size: 11 });
      }}
    />
  );
}
