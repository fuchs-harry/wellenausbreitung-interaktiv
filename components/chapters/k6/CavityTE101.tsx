"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { SIGMA } from "@/lib/constants";
import { bandwidth, etaMedium, fRes, lambda101, q0Cube, q0Cuboid, surfaceResistance, te101Fields } from "./physics";
import { centredArrow, heatRect, wallFrame } from "./draw";

const PI = Math.PI;

export function CavityTE101() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [a, setA] = useState(0.04);
  const [b, setB] = useState(0.02);
  const [c, setC] = useState(0.04);
  const [er, setEr] = useState(1);
  const [rm, setRm] = useState<"exam" | "cu">("exam");
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * PI * 0.5 * t;

  const f0 = fRes(1, 0, 1, a, b, c, er); // Gl. (6.13) = ω101/2π (S. 137)
  const RM = rm === "exam" ? 0.02 : surfaceResistance(f0, SIGMA.Cu);
  const eta = etaMedium(er);
  const Q = q0Cuboid(a, b, c, eta, RM);
  const cube = Math.abs(a - b) < 1e-4 && Math.abs(a - c) < 1e-4;
  const hAmp = Math.max(a / c, 1);
  const eNow = Math.abs(Math.cos(wt));
  const hNow = Math.abs(Math.sin(wt));

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Canvas2D
        height={280}
        ariaLabel="Draufsicht auf den Quaderresonator im TE101-Modus: e_y als Farbkarte und magnetische Feldpfeile, zeitlich animiert"
        draw={(ctx, { w, h, colors }) => {
          const L = 40, R = 16, T = 12, B = 30;
          const pw = w - L - R;
          const ph = h - T - B;
          const s = Math.min(pw / a, ph / c);
          const rw = a * s;
          const rh = c * s;
          const x0 = L + (pw - rw) / 2;
          const y0 = T + (ph - rh) / 2;
          heatRect(ctx, colors, x0, y0, rw, rh, (u, v) => te101Fields(u * a, (1 - v) * c, wt, a, c).ey * 0.85, 3);
          wallFrame(ctx, colors, x0, y0, rw, rh, 5);
          const nx = Math.max(4, Math.round(rw / 28));
          const nz = Math.max(4, Math.round(rh / 28));
          const cw = rw / nx;
          const chh = rh / nz;
          const len = 0.9 * Math.min(cw, chh);
          for (let i = 0; i < nx; i++)
            for (let j = 0; j < nz; j++) {
              const x = ((i + 0.5) / nx) * a;
              const z = ((j + 0.5) / nz) * c;
              const F = te101Fields(x, z, wt, a, c);
              centredArrow(ctx, x0 + (i + 0.5) * cw, y0 + rh - (j + 0.5) * chh, (F.hx / hAmp) * len, (-F.hz / hAmp) * len, colors.h, 1.7, colors.surface);
            }
          drawLabel(ctx, "x →", x0 + rw / 2, y0 + rh + 19, colors, { size: 12, color: colors.fg2, align: "center" });
          drawLabel(ctx, "z ↑", x0 - 12, y0 + rh / 2, colors, { size: 12, color: colors.fg2, align: "right" });
          drawLabel(ctx, "y ⊗", x0 - 12, y0 + rh + 12, colors, { size: 11, color: colors.fg2, align: "right" });
        }}
      />
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 text-xs text-fg-2">
        <span>max |e_y|(t)</span>
        <div className="h-2 rounded bg-surface-2">
          <div className="h-2 rounded" style={{ width: `${Math.round(eNow * 100)}%`, background: "var(--c-e)" }} />
        </div>
        <span>max |h|(t)</span>
        <div className="h-2 rounded bg-surface-2">
          <div className="h-2 rounded" style={{ width: `${Math.round(hNow * 100)}%`, background: "var(--c-h)" }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Legend items={[{ label: "H (hx, hz)", color: "var(--c-h)" }, { label: "Farbe: ey (rot ⊗, blau ⊙)", color: "var(--div-pos)" }]} />
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
      </div>
      <Controls cols={2}>
        <Slider label="Breite a" value={a} onChange={setA} min={0.01} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label="Höhe b" value={b} onChange={setB} min={0.005} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label="Länge c" value={c} onChange={setC} min={0.01} max={0.1} step={0.0005} format={(x) => fmtSI(x, "m")} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={5} step={0.05} />
      </Controls>
      <Segmented
        label="Wandverluste"
        value={rm}
        onChange={setRm}
        options={[
          { value: "exam", label: "ℝM = 20 mΩ (Prüfung)" },
          { value: "cu", label: "Kupfer: ℝM aus Gl. (5.11)" },
        ]}
      />
      <Readout
        items={[
          { label: <M>{String.raw`f_{101} = \omega_{101}/2\pi`}</M>, value: fmtSI(f0, "Hz", 4) },
          { label: <M>{String.raw`\lambda_{101}`}</M>, value: fmtSI(lambda101(a, c), "m") },
          { label: <M>{String.raw`\mathbb R_\mathrm{M}`}</M>, value: fmtSI(RM, "Ω") },
          { label: <M>{String.raw`Q_0`}</M>, value: fmt(Q, 4) },
          { label: <M>{String.raw`B = f_0/Q_0`}</M>, value: fmtSI(bandwidth(f0, Q), "Hz") },
          { label: <M>{String.raw`Q_0\ \text{(Würfel)}`}</M>, value: cube ? fmt(q0Cube(eta, RM), 4) : "nur für a = b = c" },
        ]}
      />
    </div>
  );
}
