"use client";

import { useRef, useState } from "react";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { instant } from "@/lib/complex";
import { fmt, fmtDeg } from "@/lib/format";
import { DEG, plateField, thetaM } from "./physics";
import { FieldMapZ } from "./FieldMapZ";

type Comp = "ex" | "ez" | "hy";
const Z_DOMAIN: [number, number] = [-1.18, 0.18];
const LABEL = { ex: "eₓ / E₀", ez: "e_z / E₀", hy: "η₀hᵧ / E₀" };

/**
 * Bild 6: Moden der Parallelplattenleitung (Abschnitt 4.3.2). Platten bei z = 0 und z = −d,
 * Vakuum (4.5). Winkel aus (4.4): cosΘ_m = m λ0/(2d); Feld aus (4.3) mit k1 → k0.
 * Frequenz in Vielfachen von f_G,1 = c/(2d) (4.8), also λ0 = 2d/(f/f_G,1).
 */
export function ParallelPlateModes() {
  const ref = useRef<HTMLDivElement>(null);
  const [m, setM] = useState(1);
  const [F, setF] = useState(1.6);
  const [comp, setComp] = useState<Comp>("ex");
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.5 * t;

  const lambda0 = 2 / F; // in Einheiten von d
  const th = thetaM(m, lambda0, 1); // NaN unterhalb der Grenzfrequenz
  const ok = !Number.isNaN(th);
  const k0d = (2 * Math.PI) / lambda0;
  const sinT = ok ? Math.sin(th) : 0;
  const cosT = ok ? Math.cos(th) : 1;

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Segmented
          label="Modus"
          value={m}
          onChange={setM}
          options={[
            { value: 0, label: "m = 0 (TEM)" },
            { value: 1, label: "m = 1" },
            { value: 2, label: "m = 2" },
            { value: 3, label: "m = 3" },
          ]}
        />
        <Segmented
          label="Komponente"
          value={comp}
          onChange={setComp}
          options={[
            { value: "ex", label: "eₓ" },
            { value: "ez", label: "e_z" },
            { value: "hy", label: "η₀hᵧ" },
          ]}
        />
      </div>
      <FieldMapZ
        height={230}
        x0={0}
        zDomain={Z_DOMAIN}
        xLabel="x / d"
        zLabel="z / d"
        colorbarLabel={LABEL[comp]}
        range={[-2, 2]}
        ariaLabel="Momentaufnahme des Feldes eines Modus zwischen den Platten einer Parallelplattenleitung"
        value={(x, z) => {
          if (z > 0 || z < -1) return NaN;
          return ok ? instant(plateField(comp, x, z, th, k0d), wt) : 0;
        }}
        overlay={(ctx, sc) => {
          const { colors } = sc;
          if (!ok) {
            const xc = (sc.sx(sc.x0) + sc.sx(sc.x1)) / 2;
            drawLabel(ctx, `f < f_G,${m}: kein reeller Winkel Θ_${m}`, xc, sc.sz(-0.62), colors, { align: "center", bold: true });
            drawLabel(ctx, "→ Modus nicht ausbreitungsfähig", xc, sc.sz(-0.38), colors, { align: "center" });
            return;
          }
          // Zick-Zack-Strahl unter dem Winkel Θ_m gegen die Plattennormale
          ctx.strokeStyle = colors.s;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.85;
          if (cosT < 1e-6) {
            drawArrow(ctx, sc.sx(sc.x0 + 0.2), sc.sz(-0.5), sc.sx(sc.x1 - 0.2), sc.sz(-0.5), colors.s, 2, 10);
          } else {
            let x = sc.x0 + 0.15;
            let z = 0;
            let dir = -1;
            const dx = Math.tan(th); // x-Fortschritt je Plattenabstand
            ctx.beginPath();
            ctx.moveTo(sc.sx(x), sc.sz(z));
            for (let i = 0; i < 60 && x < sc.x1; i++) {
              x += dx;
              z += dir;
              ctx.lineTo(sc.sx(x), sc.sz(z));
              dir = -dir;
            }
            ctx.stroke();
            // arrow head on the first segment
            const xa = sc.x0 + 0.15 + 0.6 * dx;
            drawArrow(ctx, sc.sx(xa - 0.12 * sinT), sc.sz(-0.6 + 0.12 * cosT), sc.sx(xa), sc.sz(-0.6), colors.s, 2, 10);
          }
          ctx.globalAlpha = 1;
          drawLabel(ctx, "Platte z = −d", sc.left + 6, sc.sz(-1.09), colors, { size: 11 });
          drawLabel(ctx, "Platte z = 0", sc.left + 6, sc.sz(0.09), colors, { size: 11 });
        }}
      />
      <Legend items={[{ label: `Strahl unter Θ_${m} (Überlagerung zweier HEW)`, color: "var(--c-s)" }]} />
      <Controls cols={1}>
        <Slider
          label={<M>{String.raw`f / f_{G,1}`}</M>}
          value={F}
          onChange={setF}
          min={0.3}
          max={5}
          step={0.01}
          format={(v) => fmt(v, 3)}
          hint="f_G,1 = c/(2d) (Gl. 4.8); λ₀ = c/f"
        />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`\cos\Theta_m = m\lambda_0/(2d)`}</M>, value: fmt((m * lambda0) / 2, 3) },
            { label: <M>{String.raw`\Theta_m`}</M>, value: ok ? fmtDeg(th / DEG, 1) : "–" },
            { label: <M>{String.raw`\lambda_{H,m}/\lambda_0 = 1/\sin\Theta_m`}</M>, value: ok && sinT > 1e-6 ? fmt(1 / sinT, 3) : "–" },
            { label: <M>{String.raw`f_{G,m}/f_{G,1}`}</M>, value: fmt(m, 2) },
          ]}
        />
      </div>
    </div>
  );
}
