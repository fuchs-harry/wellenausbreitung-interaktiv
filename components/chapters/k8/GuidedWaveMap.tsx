"use client";

import { useRef, useState } from "react";
import { FieldMap } from "@/components/viz/FieldMap";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { eyInstant, fieldsTE, guidedModes } from "./physics";
import { F_MAX, F_MIN, teName, useK8 } from "./state";

const Z_MAX = 8; // z/d
const X_LO = -0.3; // x/d (Metall)
const X_HI = 3;

/**
 * Abb. 6: Momentanwert e_y(x, z, t) = Re{E_y(x)·e^{−jk_z z}·e^{jωt}} im Längsschnitt (x–z-Ebene, S. 159),
 * E_y(x) nach S. 160 mit A2 = A1 cos(k_x1 d) (S. 161).
 */
export function GuidedWaveMap() {
  const st = useK8();
  const { g } = st;
  const d = g.d;
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = Math.PI * t; // Zeitlupe: eine Periode in 2 s

  const modes = guidedModes("TE", st.w, g).slice(0, 6);
  const m = Math.max(1, Math.min(st.mode, modes.length));
  const md = modes[m - 1];

  return (
    <div ref={ref} className="flex flex-col gap-4">
      {modes.length > 0 && (
        <Segmented
          value={m}
          onChange={st.setMode}
          options={modes.map((_, i) => ({ value: i + 1, label: teName(i + 1) }))}
        />
      )}
      {md ? (
        <FieldMap
          height={270}
          xDomain={[0, Z_MAX]}
          yDomain={[X_LO, X_HI]}
          xLabel="z / d"
          yLabel="x / d"
          colormap="diverging"
          range={[-1, 1]}
          colorbarLabel="e_y"
          cell={3}
          value={(zd, xd) => {
            if (xd < 0) return 0;
            const ey = fieldsTE(xd * d, md.kx1, md.kx2, d, Math.cos(md.xi)).ey * md.kx1;
            return eyInstant(ey, md.kz * d, zd, wt);
          }}
          overlay={(ctx, s) => {
            const c = s.colors;
            // Metallplatte
            ctx.fillStyle = c.conductor;
            ctx.fillRect(s.sx(0), s.sy(0), s.sx(Z_MAX) - s.sx(0), s.sy(X_LO) - s.sy(0));
            drawLabel(ctx, "metallische Platte", s.sx(0.15), (s.sy(0) + s.sy(X_LO)) / 2, c, { size: 11, color: c.fg2 });
            // Grenzfläche x = d
            ctx.strokeStyle = c.fg;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(s.sx(0), s.sy(1));
            ctx.lineTo(s.sx(Z_MAX), s.sy(1));
            ctx.stroke();
            ctx.setLineDash([]);
            drawLabel(ctx, "x = d", s.sx(Z_MAX) - 6, s.sy(1) - 9, c, { size: 11, align: "right" });
            drawLabel(ctx, "1: ε₁", s.sx(0.15), s.sy(0.5), c, { size: 12 });
            drawLabel(ctx, "2: ε₂", s.sx(0.15), s.sy(2.4), c, { size: 12 });
            drawArrow(ctx, s.sx(0.9), s.sy(2.75), s.sx(2.3), s.sy(2.75), c.s, 2.2);
            drawLabel(ctx, "k_z", s.sx(2.4), s.sy(2.75), c, { size: 12, color: c.s });
          }}
          ariaLabel="Animierter Längsschnitt: Momentanwert von e_y in der x-z-Ebene; Welle läuft in z-Richtung, klingt in Raum 2 exponentiell ab"
        />
      ) : (
        <div className="flex h-[270px] items-center justify-center rounded-lg border border-dashed border-border px-6 text-center text-sm text-fg-2">
          Unterhalb von ω_c,1 gibt es keine geführte TE-Welle. Frequenz erhöhen.
        </div>
      )}
      <Controls>
        <Slider label="Frequenz f" value={st.fGHz} onChange={st.setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
        <div className="flex items-end">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        </div>
      </Controls>
      {md && (
        <Readout
          items={[
            { label: <M>{String.raw`k_z`}</M>, value: `${fmt(md.kz, 4)} rad/m` },
            { label: <M>{String.raw`k_{x1}`}</M>, value: `${fmt(md.kx1, 4)} 1/m` },
            { label: <M>{String.raw`k_{x2}`}</M>, value: `${fmt(md.kx2, 4)} 1/m` },
            { label: <M>{String.raw`1/k_{x2}`}</M>, value: `${fmt(1e3 / md.kx2, 3)} mm` },
          ]}
        />
      )}
    </div>
  );
}
