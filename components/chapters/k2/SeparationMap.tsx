"use client";

import { useRef, useState } from "react";
import { FieldMap } from "@/components/viz/FieldMap";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime, useSize } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtDeg } from "@/lib/format";
import { TAU, rad2deg } from "@/lib/math";
import { instantaneous, kzFromSeparation, psiTilde } from "./physics";

const K = TAU; // k = 2π/λ (Gl. 2.35, verlustfrei) — Längen in Einheiten von λ
const H = 300;
// Rand der FieldMap (yLabel, xLabel, Farbskala): links 54, rechts 64, oben 10, unten 42 px
const PLOT_H = H - 10 - 42;

/**
 * Separationsbedingung (2.37) mit k_y = 0 im verlustfreien Medium (δ = ε, k reell):
 * Ψ̃ = e^{−jk_x x} e^{−jk_z z} (Gl. 2.38), k_z = √(k² − k_x²) bzw. k_z = −jα (Folie 24, abklingend).
 * Dargestellt: Momentanwert Re{Ψ̃ e^{jωt}} in der x-z-Ebene.
 */
export function SeparationMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [ratio, setRatio] = useState(0.6); // k_x / k
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const { width } = useSize(ref, { width: 640, height: H });
  const wt = TAU * 0.4 * t;
  // gleicher Maßstab in x und z, damit Winkel und Phasenfronten unverzerrt erscheinen
  const zMax = Math.round(((2 * Math.max(120, width - 118)) / PLOT_H) * 100) / 100;

  const kx = ratio * K;
  const kz = kzFromSeparation(K, kx);
  const propagating = kz.im === 0;
  const angle = rad2deg(Math.atan2(kx, kz.re)); // Winkel der Ausbreitungsrichtung zur z-Achse

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <FieldMap
        height={H}
        cell={3}
        xDomain={[0, zMax]}
        yDomain={[-1, 1]}
        xLabel="z / λ"
        yLabel="x / λ"
        range={[-1, 1]}
        colormap="diverging"
        colorbarLabel=""
        ariaLabel={
          propagating
            ? `Ebene Welle in der x-z-Ebene, Ausbreitungsrichtung ${fmt(angle, 3)} Grad zur z-Achse`
            : "Evaneszentes Feld: Phase läuft in x-Richtung, Amplitude klingt in z-Richtung ab"
        }
        value={(z, x) => instantaneous(psiTilde(kx, 0, kz, x, 0, z), wt)}
        overlay={(ctx, s) => {
          const x0 = 0.25;
          const y0 = -0.7;
          if (propagating) {
            const L = 0.7;
            const ux = kz.re / K;
            const uy = kx / K;
            drawArrow(ctx, s.sx(x0), s.sy(y0), s.sx(x0 + L * ux), s.sy(y0 + L * uy), s.colors.s, 3, 11);
            drawLabel(ctx, "Ausbreitungsrichtung", s.sx(x0 + L * ux) + 8, s.sy(y0 + L * uy), s.colors, { color: s.colors.fg, size: 12 });
          } else {
            drawArrow(ctx, s.sx(x0), s.sy(y0), s.sx(x0), s.sy(y0 + 0.9), s.colors.s, 3, 11);
            drawLabel(ctx, "Phase läuft in x", s.sx(x0) + 10, s.sy(y0 + 0.75), s.colors, { color: s.colors.fg, size: 12 });
            drawLabel(ctx, "Amplitude klingt in z ab →", s.sx(Math.min(1.2, zMax * 0.35)), s.sy(-0.85), s.colors, { color: s.colors.fg, size: 12 });
          }
        }}
      />
      <Controls>
        <Slider
          label={<span>Transversale Wellenzahl <M>{String.raw`k_x / k`}</M></span>}
          value={ratio}
          onChange={setRatio}
          min={0}
          max={1.6}
          step={0.01}
          format={(v) => fmt(v, 3)}
        />
        <div className="flex items-end justify-end">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        </div>
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`k_x/k`}</M>, value: fmt(ratio, 3) },
          {
            label: <M>{String.raw`k_z/k`}</M>,
            value: propagating ? fmt(kz.re / K, 3) : `−j·${fmt(-kz.im / K, 3)}`,
          },
          { label: <M>{String.raw`(k_x^2 + k_z^2)/k^2`}</M>, value: fmt((kx * kx + (kz.re * kz.re - kz.im * kz.im)) / (K * K), 4) },
          {
            label: <span><M>{String.raw`k_z`}</M> (Folie 24)</span>,
            value: propagating ? `reell → Wanderwelle, ${fmtDeg(angle, 1)} zur z-Achse` : "imaginär → evaneszentes Feld, abklingend",
          },
        ]}
      />
    </div>
  );
}
