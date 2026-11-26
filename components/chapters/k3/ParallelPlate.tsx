"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { TAU } from "@/lib/math";
import { fmt, fmtSI } from "@/lib/format";
import { plateVoltage, powerFieldTheory, powerLineTheory, waveImpedance, zParallelPlate } from "./physics";

const EY0 = 100; // V/m, Amplitude (Spitzenwert)

/**
 * Gl. (3.15), (3.16), S. 35: cross-section of the parallel-plate line at fixed z.
 * Skriptum S. 33/34: x nach rechts, y nach unten, z in die Zeichenebene; E = E_y0 e^{−jkz} i_y, ηH = −E_y0 e^{−jkz} i_x.
 */
export function ParallelPlate() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [dmm, setD] = useState(5);
  const [wmm, setW] = useState(20);
  const [er, setEr] = useState(1);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const d = dmm * 1e-3;
  const w = wmm * 1e-3;
  const eta = waveImpedance(er); // Medium (S. 35)
  const Z = zParallelPlate(eta, d, w); // Z_PV = η d/w
  const U = plateVoltage(EY0, d); // U = E_y0 d
  const Pf = powerFieldTheory(EY0, w, d, eta); // Gl. (3.15)
  const Pl = powerLineTheory(U, Z); // Gl. (3.16)
  const c = Math.cos(Math.PI * t); // Re{e^{jωt}} at z = 0, one period per 2 s

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Canvas2D
        height={250}
        ariaLabel="Querschnitt der Parallelplattenleitung: homogenes elektrisches Feld zwischen den Platten in y-Richtung, magnetisches Feld in minus x-Richtung, Ausbreitung in die Zeichenebene hinein."
        draw={(ctx, { w: W, h: H, colors }) => {
          const s = Math.min((0.78 * W) / wmm, (0.5 * H) / dmm); // px per mm
          const pw = wmm * s;
          const gap = dmm * s;
          const x0 = (W - pw) / 2;
          const yTop = (H - gap) / 2 - 4;
          const yBot = yTop + gap;
          const th = 6;
          // plates (y = −d top, y = 0 bottom)
          ctx.fillStyle = colors.conductor;
          ctx.fillRect(x0, yTop - th, pw, th);
          ctx.fillRect(x0, yBot, pw, th);
          // E arrows (+y = down for c > 0), length ∝ |e|
          const nE = Math.max(3, Math.floor(pw / 24));
          for (let i = 0; i < nE; i++) {
            const x = x0 + ((i + 0.5) / nE) * pw;
            const half = (gap / 2 - 3) * Math.abs(c);
            const ym = (yTop + yBot) / 2;
            if (half > 2) drawArrow(ctx, x, ym - Math.sign(c) * half, x, ym + Math.sign(c) * half, colors.e, 1.6, Math.min(8, half));
          }
          // H arrows (−x for c > 0) between the E columns
          const rows = Math.max(1, Math.min(3, Math.floor(gap / 22)));
          for (let r = 0; r < rows; r++) {
            const y = yTop + ((r + 0.5) / rows) * gap;
            for (let i = 0; i < nE - 1; i++) {
              const xm = x0 + ((i + 1) / nE) * pw;
              const half = (pw / nE / 2 - 4) * Math.abs(c);
              if (half > 2) drawArrow(ctx, xm + Math.sign(c) * half, y, xm - Math.sign(c) * half, y, colors.h, 1.4, Math.min(7, half));
            }
          }
          // dimensions
          ctx.strokeStyle = colors.fg2;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, yBot + th + 12);
          ctx.lineTo(x0 + pw, yBot + th + 12);
          ctx.moveTo(x0 - 12, yTop);
          ctx.lineTo(x0 - 12, yBot);
          ctx.stroke();
          drawLabel(ctx, `w = ${fmt(wmm, 3)} mm`, x0 + pw / 2, yBot + th + 24, colors, { color: colors.fg2, align: "center", size: 12 });
          drawLabel(ctx, "d", x0 - 22, (yTop + yBot) / 2, colors, { color: colors.fg2, align: "center", size: 13 });
          // coordinate triad (⊗ z → x, y ↓) like the Skriptum sketch
          const ox = W - 70;
          const oy = 22;
          ctx.strokeStyle = colors.fg2;
          ctx.beginPath();
          ctx.arc(ox, oy, 5, 0, TAU);
          ctx.moveTo(ox - 3.5, oy - 3.5);
          ctx.lineTo(ox + 3.5, oy + 3.5);
          ctx.moveTo(ox + 3.5, oy - 3.5);
          ctx.lineTo(ox - 3.5, oy + 3.5);
          ctx.stroke();
          drawArrow(ctx, ox + 8, oy, ox + 40, oy, colors.fg2, 1.2, 6);
          drawArrow(ctx, ox, oy + 8, ox, oy + 38, colors.fg2, 1.2, 6);
          drawLabel(ctx, "x", ox + 44, oy, colors, { color: colors.fg2, size: 12 });
          drawLabel(ctx, "y", ox + 6, oy + 36, colors, { color: colors.fg2, size: 12 });
          drawLabel(ctx, "z", ox - 16, oy - 2, colors, { color: colors.fg2, size: 12 });
          drawLabel(ctx, "E", 14, 18, colors, { color: colors.e, size: 14, bold: true });
          drawLabel(ctx, "H", 34, 18, colors, { color: colors.h, size: 14, bold: true });
        }}
      />
      <Controls cols={3}>
        <Slider label="Plattenabstand d" value={dmm} onChange={setD} min={1} max={20} step={0.5} unit="mm" />
        <Slider label="Plattenbreite w" value={wmm} onChange={setW} min={2} max={40} step={0.5} unit="mm" />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={10} step={0.1} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <>Medium <M>{String.raw`\eta`}</M></>, value: fmtSI(eta, "Ω") },
            { label: <>Geometrie <M>{String.raw`d/w`}</M></>, value: fmt(d / w, 3) },
            { label: <M>{String.raw`Z_{PV} = \eta\, d/w`}</M>, value: fmtSI(Z, "Ω") },
            { label: <M>{String.raw`U = E_{y0}\, d`}</M>, value: fmtSI(U, "V") },
            { label: <>P nach (3.15)</>, value: fmtSI(Pf, "W") },
            { label: <>P nach (3.16)</>, value: fmtSI(Pl, "W") },
          ]}
        />
      </div>
      <p className="text-xs text-fg-3">Feldamplitude fest: <M>{String.raw`E_{y0} = 100\ \mathrm{V/m}`}</M> (Spitzenwert).</p>
    </div>
  );
}
