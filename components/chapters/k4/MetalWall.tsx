"use client";

import { useRef, useState } from "react";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Segmented, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { abs, instant } from "@/lib/complex";
import { fmt, fmtDeg } from "@/lib/format";
import { DEG, metalEtaHy, metalEx, metalEz } from "./physics";
import { FieldMapZ } from "./FieldMapZ";
import { ZProfile } from "./ZProfile";

type Comp = "ex" | "ez" | "hy";
const Z_DOMAIN: [number, number] = [-2.5, 0.3];
const FN = { ex: metalEx, ez: metalEz, hy: metalEtaHy };
const LABEL = { ex: "eₓ / E₀", ez: "e_z / E₀", hy: "η₁hᵧ / E₀" };

/**
 * Bild 5: TM-Welle vor einer ideal leitenden Wand (Gl. 4.3, Folie 48): in z stehende Welle,
 * in x laufende Welle. Gestrichelt: Ebenen mit E_tang = E_x = 0 (sin(k1 z cosΘ) = 0),
 * an denen man eine zweite Metallplatte einziehen kann (Folien 48a–c → Parallelplattenleitung).
 */
export function MetalWall() {
  const ref = useRef<HTMLDivElement>(null);
  const [comp, setComp] = useState<Comp>("ex");
  const [thetaDeg, setThetaDeg] = useState(40);
  const [nodes, setNodes] = useState(true);
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.5 * t;
  const th = thetaDeg * DEG;
  const f = FN[comp];
  const cosT = Math.cos(th);
  const sinT = Math.sin(th);

  // Nullstellen von E_x: k1 z cosΘ = −mπ  →  z_m = −m λ1 / (2 cosΘ)   (Folie 50, Gl. 4.4)
  const zNodes: number[] = [];
  for (let m = 1; m < 20 && cosT > 1e-3; m++) {
    const z = -m / (2 * cosT);
    if (z < Z_DOMAIN[0]) break;
    zNodes.push(z);
  }

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Segmented
        value={comp}
        onChange={setComp}
        options={[
          { value: "ex", label: "eₓ" },
          { value: "ez", label: "e_z" },
          { value: "hy", label: "η₁hᵧ" },
        ]}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_170px]">
        <FieldMapZ
          height={300}
          x0={0}
          zDomain={Z_DOMAIN}
          xLabel="x / λ₁"
          zLabel="z / λ₁"
          colorbarLabel={LABEL[comp]}
          range={[-2, 2]}
          ariaLabel="Momentaufnahme des Feldes einer TM-Welle vor einer ideal leitenden Wand"
          value={(x, z) => (z > 0 ? NaN : instant(f(x, z, th), wt))}
          overlay={(ctx, sc) => {
            const { colors } = sc;
            if (nodes) {
              ctx.strokeStyle = colors.fg;
              ctx.lineWidth = 1.5;
              ctx.setLineDash([7, 5]);
              for (const z of zNodes) {
                ctx.beginPath();
                ctx.moveTo(sc.sx(sc.x0), sc.sz(z));
                ctx.lineTo(sc.sx(sc.x1), sc.sz(z));
                ctx.stroke();
              }
              ctx.setLineDash([]);
              if (zNodes.length) drawLabel(ctx, "Eₓ = 0", sc.sx(sc.x1) - 8, sc.sz(zNodes[0]) - 10, colors, { align: "right", size: 12 });
            }
            const xc = sc.x0 + 0.5 * (sc.x1 - sc.x0);
            const L = 0.75;
            drawArrow(ctx, sc.sx(xc - L * sinT), sc.sz(-0.1 - L * cosT), sc.sx(xc), sc.sz(-0.1), colors.s, 2.5, 10);
            drawArrow(ctx, sc.sx(xc), sc.sz(-0.1), sc.sx(xc + L * sinT), sc.sz(-0.1 - L * cosT), colors.s, 2.5, 10);
            drawLabel(ctx, "kₑ", sc.sx(xc - L * sinT) - 6, sc.sz(-0.1 - L * cosT), colors, { align: "right", bold: true });
            drawLabel(ctx, "kᵣ", sc.sx(xc + L * sinT) + 6, sc.sz(-0.1 - L * cosT), colors, { bold: true });
            drawLabel(ctx, "ideal leitendes Metall", sc.left + 8, sc.sz(0.15), colors, { size: 12 });
          }}
        />
        <div className="flex flex-col gap-1">
          <ZProfile
            height={300}
            zDomain={Z_DOMAIN}
            xMax={2}
            xLabel="Amplitude / E₀"
            zLabel="z / λ₁"
            marks={[0]}
            ariaLabel="Stehwellen-Profil der Feldkomponenten über z"
            curves={[
              { f: (z) => (z > 0 ? NaN : abs(metalEx(0, z, th))), color: "var(--c-e)", label: "|Eₓ|" },
              { f: (z) => (z > 0 ? NaN : abs(metalEz(0, z, th))), color: "var(--c-7)", label: "|E_z|", dash: "6 4" },
              { f: (z) => (z > 0 ? NaN : abs(metalEtaHy(0, z, th))), color: "var(--c-h)", label: "η₁|Hᵧ|", dash: "2 3" },
            ]}
          />
        </div>
      </div>
      <Legend
        items={[
          { label: "|Eₓ|", color: "var(--c-e)" },
          { label: "|E_z|", color: "var(--c-7)", dash: true },
          { label: "η₁|Hᵧ|", color: "var(--c-h)", dash: true },
          ...(nodes ? [{ label: "Ebenen mit E_tang = Eₓ = 0", color: "var(--fg)", dash: true }] : []),
        ]}
      />
      <Controls cols={1}>
        <Slider label={<M>{String.raw`\Theta`}</M>} value={thetaDeg} onChange={setThetaDeg} min={0} max={85} step={0.5} format={(v) => fmtDeg(v, 1)} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
          <Toggle checked={nodes} onChange={setNodes} label={<span className="pl-2">Ebenen mit Eₓ = 0 zeigen</span>} />
        </div>
        <Readout
          items={[
            { label: <M>{String.raw`\lambda_x = \lambda_1/\sin\Theta`}</M>, value: sinT > 1e-3 ? `${fmt(1 / sinT, 3)} λ₁` : "∞" },
            { label: <M>{String.raw`\text{Abstand der Ebenen }\lambda_1/(2\cos\Theta)`}</M>, value: `${fmt(1 / (2 * cosT), 3)} λ₁` },
          ]}
        />
      </div>
    </div>
  );
}
