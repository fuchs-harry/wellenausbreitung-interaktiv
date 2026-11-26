"use client";

import { useRef, useState } from "react";
import { Scene3D, Vec3 } from "@/components/viz/Scene3D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmtSI } from "@/lib/format";
import { ETA0 } from "@/lib/constants";
import { harmonic, hFromE, phaseVelocity, waveImpedance, wavelength } from "./physics";

const F = 1e9; // 1 GHz
const LAMBDA0 = wavelength(F, 1); // ≈ 0,3 m
const ZW = 4; // world length of the drawn z range (= 2 λ0)
const HS = 0.6; // display scale for η0·h

type Mode = "xy" | "yx";

const RELATION: Record<Mode, Record<"1" | "-1", string>> = {
  xy: { "1": String.raw`h_y^+ = +\dfrac{e_x^+}{\eta}`, "-1": String.raw`\dfrac{e_x^-}{h_y^-} = -\eta` },
  yx: { "1": String.raw`h_x^+ = -\dfrac{e_y^+}{\eta}`, "-1": String.raw`-\dfrac{e_y^-}{h_x^-} = -\eta` },
};

/** Gl. (3.12), S. 23–24: E ⊥ H ⊥ i_z; forward vs. backward wave; the two independent modes (eₓ,h_y) and (e_y,hₓ). */
export function HewScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<Mode>("xy");
  const [dir, setDir] = useState<1 | -1>(1);
  const [er, setEr] = useState(1);
  const [mur, setMur] = useState(1);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const v = phaseVelocity(er, mur); // Gl. (3.11)
  const eta = waveImpedance(er, mur); // S. 23
  const lambda = wavelength(F, er, mur); // Gl. (3.14)
  // k in world units: z_world = z · ZW/(2λ0)  ⇒  k_world = 2π/λ · 2λ0/ZW
  const kWorld = ((2 * Math.PI) / lambda) * ((2 * LAMBDA0) / ZW);
  const wt = Math.PI * t; // slow motion: one period per 2 s

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Scene3D
        height={330}
        up="x"
        extent={2.6}
        center={[0, 0, 2]}
        initialView={{ azimuth: -0.7, elevation: 0.32 }}
        ariaLabel="Homogene ebene Welle in 3D: elektrische und magnetische Feldstärke stehen senkrecht aufeinander und auf der Ausbreitungsrichtung z; der Poyntingvektor zeigt in Ausbreitungsrichtung."
        draw={(g) => {
          const N = 160;
          const eLine: Vec3[] = [];
          const hLine: Vec3[] = [];
          const fieldAt = (zw: number) => {
            const e = harmonic(1, wt, kWorld * zw, dir); // Gl. (3.13) bzw. (3.10) mit f2
            const ex = mode === "xy" ? e : 0;
            const ey = mode === "yx" ? e : 0;
            const { hx, hy } = hFromE(ex, ey, eta, dir); // Gl. (3.12), S. 24
            return { ex, ey, hx: hx * ETA0 * HS, hy: hy * ETA0 * HS };
          };
          for (let i = 0; i <= N; i++) {
            const zw = (ZW * i) / N;
            const f = fieldAt(zw);
            eLine.push([f.ex, f.ey, zw]);
            hLine.push([f.hx, f.hy, zw]);
          }
          // axes
          g.line([0, 0, -0.2], [0, 0, ZW + 0.3], { color: g.colors.axis, width: 1 });
          g.arrow([0, 0, 0], [1.25, 0, 0], { color: g.colors.axis, width: 1, head: 6 });
          g.arrow([0, 0, 0], [0, 1.25, 0], { color: g.colors.axis, width: 1, head: 6 });
          g.text([1.4, 0, 0], "x", { color: g.colors.fg2, size: 12 });
          g.text([0, 1.4, 0], "y", { color: g.colors.fg2, size: 12 });
          g.text([0, -0.18, ZW + 0.45], "z", { color: g.colors.fg2, size: 12 });
          // stems
          for (let i = 0; i <= 40; i++) {
            const zw = (ZW * i) / 40;
            const f = fieldAt(zw);
            g.line([0, 0, zw], [f.ex, f.ey, zw], { color: g.colors.e, width: 1.1, alpha: 0.4 });
            g.line([0, 0, zw], [f.hx, f.hy, zw], { color: g.colors.h, width: 1.1, alpha: 0.4 });
          }
          g.polyline(eLine, { color: g.colors.e, width: 2.5 });
          g.polyline(hLine, { color: g.colors.h, width: 2.5 });
          // labels at z = 0
          const f0 = fieldAt(0);
          g.text([f0.ex * 1.15 + (mode === "yx" ? 0.15 : 0), f0.ey * 1.15, -0.25], mode === "xy" ? "eₓ" : "eᵧ", { color: g.colors.e, bold: true, size: 14 });
          g.text([f0.hx * 1.15, f0.hy * 1.15 + (mode === "xy" ? 0.15 : 0), -0.25], mode === "xy" ? "hᵧ" : "hₓ", { color: g.colors.h, bold: true, size: 14 });
          // Poynting vector P = E × H points in propagation direction (S. 25)
          if (dir === 1) g.arrow([0, 0, ZW + 0.05], [0, 0, ZW + 0.85], { color: g.colors.s, width: 3, head: 11 });
          else g.arrow([0, 0, -0.05], [0, 0, -0.85], { color: g.colors.s, width: 3, head: 11 });
          g.text([0.3, 0, dir === 1 ? ZW + 0.55 : -0.55], "P", { color: g.colors.s, bold: true, size: 14 });
        }}
      />
      <Controls>
        <Segmented
          label="Feldkomponenten (zwei unabhängige Moden)"
          value={mode}
          onChange={setMode}
          options={[
            { value: "xy", label: <>eₓ und hᵧ</> },
            { value: "yx", label: <>eᵧ und hₓ</> },
          ]}
        />
        <Segmented
          label="Ausbreitungsrichtung"
          value={dir}
          onChange={setDir}
          options={[
            { value: 1, label: "vorlaufend (+z)" },
            { value: -1, label: "rücklaufend (−z)" },
          ]}
        />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={9} step={0.1} />
        <Slider label={<M>{String.raw`\mu_r`}</M>} value={mur} onChange={setMur} min={1} max={4} step={0.1} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
          <span className="text-sm text-fg-2">
            <M>{RELATION[mode][String(dir) as "1" | "-1"]}</M>
          </span>
        </div>
        <Readout
          items={[
            { label: <M>{String.raw`\eta`}</M>, value: fmtSI(eta, "Ω") },
            { label: <M>{String.raw`v`}</M>, value: fmtSI(v, "m/s") },
            { label: <>λ bei 1 GHz</>, value: fmtSI(lambda, "m") },
            { label: <M>{String.raw`|h|/|e| = 1/\eta`}</M>, value: fmtSI(1 / eta, "S") },
          ]}
        />
      </div>
    </div>
  );
}
