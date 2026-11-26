"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { C, abs, arg, c, exp, instant, mul } from "@/lib/complex";
import { fmt, fmtDeg } from "@/lib/format";
import { currentIntegral } from "./physics";
import { r2 } from "./util";

// (5.4) mit x in Einheiten von d1: k_x1·d1 = −1 + j, also e^{jk_x1 x} = e^{−x/d1} e^{−jx/d1}
const KX1: C = c(-1, 1);
const X_MAX = 5;

/** Komplexe Ebene des laufenden Integrals I(X) ∝ ∫_0^X e^{jk_x1 x} dx (gleicher Maßstab in Re und Im). */
function ComplexPlane({ X }: { X: number }) {
  const W = 300;
  const H = 250;
  const re0 = -0.12;
  const re1 = 0.95;
  const im0 = -0.62;
  const im1 = 0.18;
  const k = Math.min(W / (re1 - re0), H / (im1 - im0));
  const px = (z: C) => r2((z.re - re0) * k);
  const py = (z: C) => r2((im1 - z.im) * k);
  const path = (u0: number, u1: number) => {
    const n = 120;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const z = currentIntegral(KX1, u0 + ((u1 - u0) * i) / n);
      d += `${i ? "L" : "M"}${px(z)},${py(z)}`;
    }
    return d;
  };
  const zX = currentIntegral(KX1, X);
  const zInf = currentIntegral(KX1, 60); // → j/k_x1
  const o = c(0, 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[250px] w-full" role="img" aria-label="Laufendes Stromintegral in der komplexen Ebene, spiralförmig gegen j/k_x1">
      <line x1={0} x2={W} y1={py(o)} y2={py(o)} style={{ stroke: "var(--axis)" }} />
      <line x1={px(o)} x2={px(o)} y1={0} y2={H} style={{ stroke: "var(--axis)" }} />
      <text x={W - 4} y={py(o) + 15} fontSize={12} textAnchor="end" style={{ fill: "var(--fg-2)" }}>
        Re
      </text>
      <text x={px(o) + 6} y={14} fontSize={12} style={{ fill: "var(--fg-2)" }}>
        Im
      </text>
      {[0.25, 0.5, 0.75].map((v) => (
        <text key={v} x={px(c(v, 0))} y={py(o) - 5} fontSize={10} textAnchor="middle" style={{ fill: "var(--fg-3)" }}>
          {fmt(v, 2)}
        </text>
      ))}
      {[-0.25, -0.5].map((v) => (
        <text key={v} x={px(o) - 4} y={py(c(0, v)) + 4} fontSize={10} textAnchor="end" style={{ fill: "var(--fg-3)" }}>
          {fmt(v, 2)}
        </text>
      ))}
      <path d={path(0, X_MAX * 1.6)} style={{ fill: "none", stroke: "var(--fg-3)", strokeWidth: 1.2, strokeDasharray: "3 3" }} />
      {X > 0 && <path d={path(0, X)} style={{ fill: "none", stroke: "var(--c-s)", strokeWidth: 2.5 }} />}
      <line x1={px(o)} y1={py(o)} x2={px(zInf)} y2={py(zInf)} style={{ stroke: "var(--fg-3)", strokeDasharray: "2 3" }} />
      <circle cx={px(zInf)} cy={py(zInf)} r={4} style={{ fill: "var(--fg)" }} />
      <text x={px(zInf) + 8} y={py(zInf) + 14} fontSize={12} style={{ fill: "var(--fg)" }}>
        j/k_x1 (X → ∞)
      </text>
      <circle cx={px(zX)} cy={py(zX)} r={6} style={{ fill: "var(--surface)" }} />
      <circle cx={px(zX)} cy={py(zX)} r={4.5} style={{ fill: "var(--c-s)" }} />
    </svg>
  );
}

/** Abb. 5: Stromdichte im Quasileiter und das Stromintegral (5.6) als Grenzwert. */
export function CurrentIntegral() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [X, setX] = useState(1);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.3 * t;

  // S = σ1 E (S. 59b) mit E_z1 = A1 e^{jk_x1 x}: s_z/(σ1|A1|) = Re{e^{jk_x1 x} e^{jωt}}
  const sz = (u: number) => instant(exp(mul(c(0, u), KX1)), wt);
  const zX = currentIntegral(KX1, X);
  const zInf = currentIntegral(KX1, 60);

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
        <Plot
          height={250}
          ariaLabel="Stromdichte im Quasileiter über der Tiefe x/d1 mit Einhüllender"
          x={{ domain: [0, X_MAX], label: "x / d₁" }}
          y={{ domain: [-1.05, 1.05], label: "s_z / (σ₁|A₁|)" }}
          series={[
            { fn: (u) => Math.exp(-u), color: "var(--fg-3)", dash: "4 4", label: "±e^(−x/d₁)", noHover: true },
            { fn: (u) => -Math.exp(-u), color: "var(--fg-3)", dash: "4 4", noHover: true },
            { fn: sz, color: "var(--c-1)", label: "s_z(x, t)" },
          ]}
          legend={false}
          vlines={[{ at: X, color: "var(--c-s)", label: "X", dash: "0" }]}
          under={({ sx, h }) => (
            <rect x={0} y={0} width={r2(Math.max(0, sx(X)))} height={r2(h)} style={{ fill: "var(--c-s)", fillOpacity: 0.1 }} />
          )}
          hoverFormatX={(u) => `${fmt(u, 3)} d₁`}
        />
        <ComplexPlane X={X} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-fg-2">
        <span>links: Momentanwert der Stromdichte (blau), Einhüllende e^(−x/d₁) (gestrichelt), integrierter Bereich 0 … X</span>
        <span>rechts: ∫₀^X e^(jk_x1·x) dx in Einheiten von d₁ (grün), Grenzwert j/k_x1</span>
      </div>
      <Controls cols={2}>
        <Slider label="Integrationstiefe X" value={X} onChange={setX} min={0} max={X_MAX} step={0.05} format={(v) => `${fmt(v, 3)} d₁`} />
        <div className="flex items-end">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        </div>
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`|I_z(X)| / |I_z|`}</M>, value: `${fmt((abs(zX) / abs(zInf)) * 100, 3)} %`, color: "var(--c-s)" },
          { label: <M>{String.raw`\arg I_z(X)`}</M>, value: fmtDeg((arg(zX) * 180) / Math.PI, 1) },
          { label: <M>{String.raw`\arg (\j/k_{x1})`}</M>, value: fmtDeg((arg(zInf) * 180) / Math.PI, 1) },
          { label: <M>{String.raw`|\j/k_{x1}|`}</M>, value: `${fmt(abs(zInf), 4)} d₁` },
        ]}
      />
    </div>
  );
}
