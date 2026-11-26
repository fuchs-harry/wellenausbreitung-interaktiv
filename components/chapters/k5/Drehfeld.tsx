"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { instant } from "@/lib/complex";
import { fmt, fmtDeg, fmtSI } from "@/lib/format";
import { ThemeColors } from "@/lib/theme";
import { ERDBODEN, Phasors, phasors, poynting, surfaceWave } from "./physics";
import { fmtHz } from "./util";

const N = 180;

/** Ortskurve e(t) = Re{(E_z, E_x) e^{jωt}} – nur zum Zeichnen, normiert auf das Maximum. */
function trace(p: Phasors) {
  const pts: [number, number][] = [];
  let max = 0;
  let iMax = 0;
  for (let i = 0; i < N; i++) {
    const wt = (2 * Math.PI * i) / N;
    const ez = instant(p.Ez, wt);
    const ex = instant(p.Ex, wt);
    pts.push([ez, ex]);
    const m = ez * ez + ex * ex;
    if (m > max) {
      max = m;
      iMax = i;
    }
  }
  return { pts, max: Math.sqrt(max), major: pts[iMax] };
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: ThemeColors,
  p: Phasors,
  wt: number,
  title: string,
) {
  const { pts, max } = trace(p);
  const cx = w / 2;
  const cy = h / 2 + 8;
  const R = Math.min(w, h - 40) * 0.42;
  const X = (ez: number) => cx + (ez / max) * R;
  const Y = (ex: number) => cy + (ex / max) * R; // x zeigt nach unten (Folie 53)
  // Achsen
  ctx.strokeStyle = colors.axis;
  ctx.lineWidth = 1;
  drawArrow(ctx, cx - R - 12, cy, cx + R + 14, cy, colors.axis, 1, 7);
  drawArrow(ctx, cx, cy - R - 12, cx, cy + R + 14, colors.axis, 1, 7);
  drawLabel(ctx, "e_z", cx + R + 10, cy - 12, colors, { size: 12, color: colors.fg2, align: "right" });
  drawLabel(ctx, "e_x", cx + 8, cy + R + 8, colors, { size: 12, color: colors.fg2 });
  // Ortskurve (elliptisches Drehfeld)
  ctx.strokeStyle = colors.e;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  pts.forEach(([ez, ex], i) => (i === 0 ? ctx.moveTo(X(ez), Y(ex)) : ctx.lineTo(X(ez), Y(ex))));
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  // Zeitwert e(t)
  const ez = instant(p.Ez, wt);
  const ex = instant(p.Ex, wt);
  drawArrow(ctx, cx, cy, X(ez), Y(ex), colors.e, 2.5, 9);
  // Wirkleistungsdichte Re{T} = Re{½ E × H*} (S. 60a): Richtung
  const { Tx, Tz } = poynting(p);
  const tl = Math.hypot(Tx.re, Tz.re);
  drawArrow(ctx, cx, cy, cx + (Tz.re / tl) * R * 0.75, cy + (Tx.re / tl) * R * 0.75, colors.s, 2.5, 9);
  drawLabel(ctx, title, 8, 12, colors, { size: 12, bold: true });
}

/** Abb. 4: elliptische Drehfelder knapp über und knapp unter der Grenzfläche (S. 57). */
export function Drehfeld() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState(1e6);
  const [sigma1, setSigma1] = useState<number>(ERDBODEN.sigma);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.35 * t;

  const sw = useMemo(() => surfaceWave(f, { epsR1: ERDBODEN.epsR, sigma1 }), [f, sigma1]);
  const pAir = phasors(sw, -1e-12);
  const pCond = phasors(sw, 0);

  // Neigung der großen Halbachse (reine Geometrie der gezeichneten Ortskurve)
  const mAir = trace(pAir).major;
  const tiltAir = (Math.atan(Math.abs(mAir[0] / mAir[1])) * 180) / Math.PI * Math.sign(-mAir[0] * mAir[1]);
  const mCond = trace(pCond).major;
  const tiltCond = (Math.atan(Math.abs(mCond[1] / mCond[0])) * 180) / Math.PI * Math.sign(mCond[0] * mCond[1]);
  const T = poynting(pAir);
  const tAngle = (Math.atan2(T.Tx.re, T.Tz.re) * 180) / Math.PI;

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-[var(--medium-2)]">
          <Canvas2D
            height={260}
            ariaLabel="Ortskurve des elektrischen Feldes knapp über der Grenzfläche in Luft"
            draw={(ctx, { w, h, colors }) => drawPanel(ctx, w, h, colors, pAir, wt, "Medium 2 (Luft), x = 0⁻")}
          />
        </div>
        <div className="rounded-lg bg-[color-mix(in_srgb,var(--conductor)_35%,transparent)]">
          <Canvas2D
            height={260}
            ariaLabel="Ortskurve des elektrischen Feldes knapp unter der Grenzfläche im Erdboden"
            draw={(ctx, { w, h, colors }) => drawPanel(ctx, w, h, colors, pCond, wt, "Medium 1 (Erdboden), x = 0⁺")}
          />
        </div>
      </div>
      <Legend
        items={[
          { label: "e(t) – Zeitwert des E-Vektors", color: "var(--c-e)" },
          { label: "Ortskurve (Ellipse), je Panel normiert", color: "var(--c-e)", dash: true },
          { label: "Richtung von Re{T}, T = ½ E × H*", color: "var(--c-s)" },
        ]}
      />
      <Controls cols={2}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e4} max={1e7} log format={fmtHz} />
        <Slider label={<M>{String.raw`\sigma_1`}</M>} value={sigma1} onChange={setSigma1} min={1e-4} max={1} log format={(v) => fmtSI(v, "S/m", 3)} />
      </Controls>
      <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
      <Readout
        items={[
          { label: <M>{String.raw`s_1`}</M>, value: fmt(sw.s1, 3) },
          { label: <M>{String.raw`|E_{x2}| / |E_{z2}|`}</M>, value: fmt(Math.hypot(pAir.Ex.re, pAir.Ex.im) / Math.hypot(pAir.Ez.re, pAir.Ez.im), 3) },
          { label: "große Achse in Luft", value: `${fmtDeg(Math.abs(tiltAir), 2)} ${tiltAir >= 0 ? "nach vorn" : "nach hinten"} geneigt` },
          { label: "große Achse im Boden", value: `${fmtDeg(Math.abs(tiltCond), 2)} ${tiltCond >= 0 ? "nach unten" : "nach oben"} geneigt` },
          { label: <M>{String.raw`\Re\{\vec T\}\ \text{in Luft}`}</M>, value: `${fmtDeg(tAngle, 2)} in den Boden geneigt` },
          { label: <M>{String.raw`\Re\{T_x\}/\Re\{T_z\}\ \text{in Luft}`}</M>, value: fmt(T.Tx.re / T.Tz.re, 3) },
        ]}
      />
    </div>
  );
}
