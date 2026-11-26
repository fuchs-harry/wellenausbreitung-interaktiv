"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { fG, kz2, lambdaFree, lambdaH, te10Fields, x0Circular, XBAND } from "./physics";
import { centredArrow, heatRect } from "./draw";

const PI = Math.PI;

export function TE10Wave() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState(10e9);
  const [showCirc, setShowCirc] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * PI * 0.5 * t; // Zeitlupe: eine Periode in 2 s

  const a = XBAND.a;
  const k2 = kz2(f, 1, 0, a, XBAND.b); // Gl. (6.5) mit m = 1, n = 0
  const prop = k2 > 0;
  const kzAbs = Math.sqrt(Math.abs(k2));
  const x0 = prop ? x0Circular(a, kzAbs) : NaN;
  const lamH = lambdaH(lambdaFree(f), 2 * a);
  const hAmp = Math.max((kzAbs * a) / PI, 1); // largest of |H_x|, |H_z| (S. 128)

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Canvas2D
        height={250}
        ariaLabel="Draufsicht auf den TE10-Hohlleiter: e_y als Farbkarte, magnetische Feldpfeile, Ausbreitung in z-Richtung"
        draw={(ctx, { w, h, colors }) => {
          const L = 34, R = 12, T = 22, B = 34;
          const pw = w - L - R;
          const ph = h - T - B;
          const s = ph / a; // gleicher Maßstab in x und z
          const zMax = pw / s;
          heatRect(ctx, colors, L, T, pw, ph, (u, v) => te10Fields(v * a, u * zMax, wt, a, k2).ey * 0.85, 3);
          ctx.fillStyle = colors.conductor;
          ctx.fillRect(L, T - 6, pw, 6);
          ctx.fillRect(L, T + ph, pw, 6);

          const nz = Math.max(4, Math.round(pw / 30));
          const nx = Math.max(3, Math.round(ph / 30));
          const cz = pw / nz;
          const cx = ph / nx;
          const len = 0.9 * Math.min(cz, cx);
          ctx.globalAlpha = showCirc && prop ? 0.55 : 1;
          for (let i = 0; i < nz; i++)
            for (let j = 0; j < nx; j++) {
              const z = ((i + 0.5) / nz) * zMax;
              const x = ((j + 0.5) / nx) * a;
              const F = te10Fields(x, z, wt, a, k2);
              centredArrow(ctx, L + (i + 0.5) * cz, T + (j + 0.5) * cx, (F.hz / hAmp) * len, (F.hx / hAmp) * len, colors.h, 1.7, colors.surface);
            }
          ctx.globalAlpha = 1;

          if (showCirc && prop) {
            for (const [xp, tag] of [[x0, "x₀"], [a - x0, "a − x₀"]] as const) {
              const py = T + xp * s;
              ctx.strokeStyle = colors.fg;
              ctx.setLineDash([4, 4]);
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(L, py);
              ctx.lineTo(L + pw, py);
              ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, tag, L + pw - 4, py - 8, colors, { size: 11, align: "right" });
              for (const uz of [0.22, 0.58]) {
                const zc = uz * zMax;
                const F = te10Fields(xp, zc, wt, a, k2);
                const r = (len * Math.abs(Math.cos((PI * xp) / a))) / hAmp; // |H_z| = |H_x| bei x0
                const px = L + zc * s;
                ctx.strokeStyle = colors.fg3;
                ctx.beginPath();
                ctx.arc(px, py, Math.max(2, r), 0, 2 * PI);
                ctx.stroke();
                const vx = (F.hz / hAmp) * len;
                const vy = (F.hx / hAmp) * len;
                centredArrow(ctx, px + vx / 2, py + vy / 2, vx, vy, colors.h, 2.4, colors.surface);
              }
            }
          }
          ctx.fillStyle = colors.fg2;
          drawLabel(ctx, "z →", L + pw / 2, h - 10, colors, { size: 12, color: colors.fg2, align: "center" });
          drawLabel(ctx, "x", 12, T + 14, colors, { size: 12, color: colors.fg2, align: "center" });
          drawLabel(ctx, "↓", 12, T + 30, colors, { size: 12, color: colors.fg2, align: "center" });
          drawLabel(ctx, "y ⊗", 4, T - 10, colors, { size: 11, color: colors.fg2 });
          drawLabel(ctx, `0 … ${fmt(zMax * 1e3, 3)} mm`, L + pw, h - 10, colors, { size: 11, color: colors.fg3, align: "right" });
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Legend
          items={[
            { label: "H (hx, hz)", color: "var(--c-h)" },
            { label: "Farbe: ey (rot: in die Zeichenebene ⊗, blau: heraus ⊙)", color: "var(--div-pos)" },
          ]}
        />
        <Toggle checked={showCirc} onChange={setShowCirc} label="Drehfeld bei x₀ (Übung 11)" />
      </div>
      <Controls cols={1}>
        <Slider
          label="Frequenz f"
          value={f}
          onChange={setF}
          min={4e9}
          max={13e9}
          step={0.02e9}
          format={(x) => fmtSI(x, "Hz")}
          hint={`X-Band, a = 22,86 mm: f_G,10 = ${fmtSI(fG(1, 0, a, XBAND.b), "Hz")}`}
        />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={
            prop
              ? [
                  { label: <M>{String.raw`\lambda_\mathrm{H}`}</M>, value: fmtSI(lamH, "m") },
                  { label: <M>{String.raw`|H_x|_{\max}/|H_z|_{\max} = k_z a/\pi`}</M>, value: fmt((kzAbs * a) / PI, 3) },
                  { label: <M>{String.raw`x_0 \,;\; a - x_0`}</M>, value: `${fmt(x0 * 1e3, 3)} mm ; ${fmt((a - x0) * 1e3, 3)} mm` },
                ]
              : [
                  { label: <M>{String.raw`k_z`}</M>, value: `−j·${fmt(kzAbs, 3)} 1/m (evaneszent)` },
                  { label: "Abfall auf 1/e nach", value: fmtSI(1 / kzAbs, "m") },
                  { label: "Drehfeld", value: "keines (Hx, Hz gleichphasig)" },
                ]
          }
        />
      </div>
    </div>
  );
}
