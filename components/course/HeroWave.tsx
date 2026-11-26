"use client";

import { useRef } from "react";
import { Scene3D, Vec3 } from "@/components/viz/Scene3D";
import { useAnimationTime } from "@/components/viz/hooks";

/**
 * Decorative hero: a linearly polarized plane wave e_x = E0 cos(ωt − kz), h_y = e_x / η  (Gl. 3.13, 3.12).
 */
export function HeroWave() {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useAnimationTime({ playing: true, speed: 1, ref });

  return (
    <div ref={ref} className="rounded-2xl border border-border bg-surface p-2">
      <Scene3D
        height={300}
        up="x"
        extent={2.3}
        center={[0, 0, 2]}
        initialView={{ azimuth: -0.75, elevation: 0.32 }}
        ariaLabel="Animierte homogene ebene Welle: E in x-Richtung, H in y-Richtung, Ausbreitung in z"
        draw={(g) => {
          const k = 2 * Math.PI / 2;
          const wt = 2 * t;
          const N = 120;
          const eLine: Vec3[] = [];
          const hLine: Vec3[] = [];
          for (let i = 0; i <= N; i++) {
            const z = (4 * i) / N;
            const v = Math.cos(wt - k * z);
            eLine.push([v, 0, z]);
            hLine.push([0, v * 0.75, z]);
          }
          g.line([0, 0, 0], [0, 0, 4.4], { color: g.colors.axis, width: 1 });
          for (let i = 0; i <= 24; i++) {
            const z = (4 * i) / 24;
            const v = Math.cos(wt - k * z);
            g.line([0, 0, z], [v, 0, z], { color: g.colors.e, width: 1.2, alpha: 0.45 });
            g.line([0, 0, z], [0, v * 0.75, z], { color: g.colors.h, width: 1.2, alpha: 0.45 });
          }
          g.polyline(eLine, { color: g.colors.e, width: 2.5 });
          g.polyline(hLine, { color: g.colors.h, width: 2.5 });
          g.arrow([0, 0, 4.0], [0, 0, 4.6], { color: g.colors.s, width: 2.5 });
          g.text([1.25, 0, 0.2], "E", { color: g.colors.e, bold: true, size: 15 });
          g.text([0, 1.05, 0.2], "H", { color: g.colors.h, bold: true, size: 15 });
          g.text([0.25, 0, 4.75], "z", { color: g.colors.fg2 });
        }}
      />
    </div>
  );
}
