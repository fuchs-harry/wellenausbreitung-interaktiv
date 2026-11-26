"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { mixHex } from "@/lib/theme";
import { eFieldR, eMax, hFieldPhi, zLossless } from "./physics";

const RA_MM = 5; // Außenradius r_a = 5 mm (fest)
const U0 = 1000; // Spannung U = 1 kV zwischen Innen- und Außenleiter

type Mode = "both" | "e" | "h";

/**
 * Fig. 7.2.1: TEM-Feldbild im Querschnitt. E radial, H azimutal, beide ∝ 1/r
 * (E = τ/(2πε)·e_r/r mit τ = C′U, S. 149/153; H_φ = I/(2πr), S. 148; I = U/Z_L nach Gl. 7.4).
 */
export function CoaxFieldPicture() {
  const ref = useRef<HTMLDivElement>(null);
  const [ri, setRi] = useState(1.5);
  const [er, setEr] = useState(1);
  const [mode, setMode] = useState<Mode>("both");
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const ph = Math.cos(2 * Math.PI * 0.25 * t); // Re{e^{jωt}}, eine Periode = 4 s

  const x = RA_MM / ri;
  const zl = zLossless(x, er); // Gl. (7.12)
  const I0 = U0 / zl; // Gl. (7.4): U_v = Z_L I_v
  const eMaxV = eMax(U0, ri * 1e-3, x); // V/m, S. 153
  const hRi = hFieldPhi(ri * 1e-3, I0); // A/m, S. 148
  const eOverH = eFieldR(ri * 1e-3, U0, x, er) / hRi;

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Canvas2D
          height={290}
          ariaLabel="Querschnitt einer Koaxialleitung: radiale elektrische Feldlinien zwischen Innen- und Außenleiter, kreisförmige magnetische Feldlinien, Hintergrundfarbe proportional zur Feldstärke 1/r"
          draw={(ctx, { w, h, colors }) => {
            const cx = w / 2;
            const cy = h / 2;
            const rOut = Math.min(w, h) / 2 - 10;
            const raPx = rOut / 1.13;
            const riPx = (ri / RA_MM) * raPx;
            const amp = Math.abs(ph);

            // Dielektrikum: Farbe ∝ |E| ∝ 1/r (normiert auf r_i)
            const grad = ctx.createRadialGradient(cx, cy, riPx, cx, cy, raPx);
            for (let k = 0; k <= 12; k++) {
              const r = ri + ((RA_MM - ri) * k) / 12;
              grad.addColorStop(k / 12, mixHex(colors.surface, colors.e, 0.08 + 0.5 * (ri / r) * amp));
            }
            ctx.beginPath();
            ctx.arc(cx, cy, raPx, 0, 2 * Math.PI);
            ctx.arc(cx, cy, riPx, 0, 2 * Math.PI, true);
            ctx.fillStyle = grad;
            ctx.fill();

            // Leiter
            ctx.beginPath();
            ctx.arc(cx, cy, rOut, 0, 2 * Math.PI);
            ctx.arc(cx, cy, raPx, 0, 2 * Math.PI, true);
            ctx.fillStyle = colors.conductor;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy, riPx, 0, 2 * Math.PI);
            ctx.fill();
            ctx.strokeStyle = colors.axis;
            ctx.lineWidth = 1;
            for (const r of [rOut, raPx, riPx]) {
              ctx.beginPath();
              ctx.arc(cx, cy, r, 0, 2 * Math.PI);
              ctx.stroke();
            }

            ctx.globalAlpha = 0.25 + 0.75 * amp;
            // E: 16 radiale Feldlinien – ihre Dichte wächst nach innen wie 1/r
            if (mode !== "h") {
              for (let k = 0; k < 16; k++) {
                const a = (k * 2 * Math.PI) / 16;
                const [c0, s0] = [Math.cos(a), Math.sin(a)];
                const r1 = riPx + 2;
                const r2 = raPx - 2;
                if (ph >= 0) drawArrow(ctx, cx + r1 * c0, cy + r1 * s0, cx + r2 * c0, cy + r2 * s0, colors.e, 1.6, 7);
                else drawArrow(ctx, cx + r2 * c0, cy + r2 * s0, cx + r1 * c0, cy + r1 * s0, colors.e, 1.6, 7);
              }
            }
            // H: Kreise mit logarithmischem Abstand (gleicher Fluss dazwischen) → Dichte ∝ 1/r
            if (mode !== "e") {
              ctx.setLineDash([5, 4]);
              for (let k = 0; k < 4; k++) {
                const r = riPx * Math.pow(raPx / riPx, (k + 0.5) / 4);
                ctx.strokeStyle = colors.h;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, 2 * Math.PI);
                ctx.stroke();
                ctx.setLineDash([]);
                for (let q = 0; q < 4; q++) {
                  const a = Math.PI / 16 + (q * Math.PI) / 2 + k * 0.4;
                  const px = cx + r * Math.cos(a);
                  const py = cy + r * Math.sin(a);
                  // z zeigt in die Bildebene (⊗): +e_φ läuft auf dem Bildschirm im Uhrzeigersinn
                  const sgn = ph >= 0 ? 1 : -1;
                  const tx = -Math.sin(a) * sgn;
                  const ty = Math.cos(a) * sgn;
                  drawArrow(ctx, px - tx * 6, py - ty * 6, px + tx * 6, py + ty * 6, colors.h, 1.6, 7);
                }
                ctx.setLineDash([5, 4]);
              }
              ctx.setLineDash([]);
            }
            ctx.globalAlpha = 1;

            drawLabel(ctx, "⊗ z", 10, 16, colors, { color: colors.fg2 });
            if (mode !== "h") drawLabel(ctx, "E", cx + raPx * 0.72, cy - 10, colors, { color: colors.e, bold: true });
            if (mode !== "e") drawLabel(ctx, "H", cx - 8, cy - riPx - (raPx - riPx) * 0.35, colors, { color: colors.h, bold: true, align: "right" });
          }}
        />
        <Plot
          height={290}
          x={{ domain: [0, RA_MM + 0.3], label: "r in mm" }}
          y={{ domain: [0, 2.5], label: "E_r in kV/mm (U = 1 kV)" }}
          series={[
            {
              // nur zwischen r_i und r_a abtasten, damit die Füllfläche (= U) dort beginnt
              points: Array.from({ length: 200 }, (_, k): [number, number] => {
                const r = ri + ((RA_MM - ri) * k) / 199;
                return [r, eFieldR(r * 1e-3, U0, x, er) / 1e6];
              }),
              color: "var(--c-e)",
              label: "E_r(r)",
              fill: true,
            },
          ]}
          vlines={[
            { at: ri, label: "rᵢ" },
            { at: RA_MM, label: "rₐ" },
          ]}
          markers={[{ x: ri, y: eMaxV / 1e6, color: "var(--c-e)", label: "E_max" }]}
          hoverFormatX={(r) => `${fmt(r, 3)} mm`}
          hoverFormatY={(v) => `${fmt(v, 3)} kV/mm`}
          ariaLabel="Radialer Verlauf der elektrischen Feldstärke zwischen Innen- und Außenleiter, abfallend mit 1/r; die Fläche unter der Kurve ist die Spannung U"
        >
          {({ sx, sy }) => {
            const rm = Math.sqrt(ri * RA_MM);
            const yl = Math.min(2.2, (eFieldR(rm * 1e-3, U0, x, er) / 1e6) * 0.45);
            return (
              <text
                x={Math.round(sx(rm) * 100) / 100}
                y={Math.round(sy(yl) * 100) / 100}
                textAnchor="middle"
                fontSize={12}
                style={{ fill: "var(--fg)", stroke: "var(--surface)", strokeWidth: 3, paintOrder: "stroke" }}
              >
                Fläche = U
              </text>
            );
          }}
        </Plot>
      </div>
      <Legend
        items={[
          { label: "E-Feldlinien (radial)", color: "var(--c-e)" },
          { label: "H-Feldlinien (azimutal)", color: "var(--c-h)", dash: true },
        ]}
      />
      <Controls>
        <Slider label={<>Innenradius <M>{String.raw`r_i`}</M> (bei <M>{String.raw`r_a = 5\,\mathrm{mm}`}</M>)</>} value={ri} onChange={setRi} min={0.2} max={4.5} step={0.01} format={(v) => `${fmt(v, 3)} mm`} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={10} step={0.05} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "both", label: "E und H" },
              { value: "e", label: "nur E" },
              { value: "h", label: "nur H" },
            ]}
          />
        </div>
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`r_a/r_i`}</M>, value: fmt(x, 3) },
          { label: <><M>{String.raw`Z_L`}</M> (7.12)</>, value: `${fmt(zl, 3)} Ω` },
          { label: <M>{String.raw`E_\mathrm{max} = E_r(r_i)`}</M>, value: `${fmt(eMaxV / 1e6, 3)} kV/mm` },
          { label: <M>{String.raw`H_\varphi(r_i)`}</M>, value: `${fmt(hRi, 3)} A/m` },
          { label: <M>{String.raw`E_r/H_\varphi`}</M>, value: `${fmt(eOverH, 4)} Ω` },
          { label: <M>{String.raw`I = U/Z_L`}</M>, value: `${fmt(I0, 3)} A` },
        ]}
      />
    </div>
  );
}
