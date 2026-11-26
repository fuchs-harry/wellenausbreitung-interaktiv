"use client";

import { useRef, useState } from "react";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, Legend, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { abs, instant } from "@/lib/complex";
import { fmt, fmtDeg, fmtFixed } from "@/lib/format";
import { DEG, fieldTE, fieldTMx, fieldTMz, interfaceState, phase, Pol } from "./physics";
import { FieldMapZ } from "./FieldMapZ";
import { ZProfile } from "./ZProfile";

type Comp = "ey" | "ex" | "ez";
const Z_DOMAIN: [number, number] = [-2, 1.5];

/**
 * Bild 3: Momentaufnahme des Feldes an der Grenzfläche (Ansatz Folie 41, Fresnel Folie 42/43).
 * Medium 1: einfallende + reflektierte Welle, Medium 2: transmittierte Welle – bei
 * Totalreflexion evaneszent (Folie 44a).
 */
export function InterfaceField() {
  const ref = useRef<HTMLDivElement>(null);
  const [pol, setPol] = useState<Pol>("TE");
  const [tmComp, setTmComp] = useState<"ex" | "ez">("ex");
  const [thetaDeg, setThetaDeg] = useState(55);
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1);
  const [playing, setPlaying] = useState(true);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = 2 * Math.PI * 0.5 * t;

  const comp: Comp = pol === "TE" ? "ey" : tmComp;
  const s = interfaceState(n1, n2, thetaDeg * DEG, pol);
  const field = comp === "ey" ? fieldTE : comp === "ex" ? fieldTMx : fieldTMz;

  // color range from the largest possible amplitude (medium 1: |a|(1+|Γ|), medium 2: |T·b| at z = 0)
  const a1 = comp === "ey" ? 1 : comp === "ex" ? s.cos1 : s.sin1;
  const a2 = comp === "ey" ? abs(s.T) : comp === "ex" ? abs(s.T) * abs(s.cosT) : abs(s.T) * Math.abs(s.sinT);
  const R = Math.max(0.5, Math.ceil(2 * Math.max(a1 * (1 + abs(s.G)), a2)) / 2);

  const compLabel = comp === "ey" ? "eᵧ / E₀" : comp === "ex" ? "eₓ / E₀" : "e_z / E₀";
  const preset = (a: number, b: number, th: number) => {
    setN1(a);
    setN2(b);
    setThetaDeg(th);
  };

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Segmented
            value={pol}
            onChange={setPol}
            options={[
              { value: "TE", label: "TE (s-Pol.)" },
              { value: "TM", label: "TM (p-Pol.)" },
            ]}
          />
          {pol === "TM" && (
            <Segmented
              value={tmComp}
              onChange={setTmComp}
              options={[
                { value: "ex", label: "eₓ (tangential)" },
                { value: "ez", label: "e_z (normal)" },
              ]}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => preset(1, 1.5, 45)}>Luft → Glas, 45°</Button>
          <Button onClick={() => preset(1.5, 1, 55)}>Glas → Luft, 55°</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_170px]">
        <FieldMapZ
          height={320}
          x0={0}
          zDomain={Z_DOMAIN}
          xLabel="x / λ₁"
          zLabel="z / λ₁"
          colorbarLabel={compLabel}
          range={[-R, R]}
          ariaLabel="Momentaufnahme des elektrischen Feldes von einfallender, reflektierter und transmittierter Welle"
          value={(x, z) => instant(field(x, z, s), wt)}
          overlay={(ctx, sc) => {
            const { colors } = sc;
            ctx.strokeStyle = colors.fg;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(sc.sx(sc.x0), sc.sz(0));
            ctx.lineTo(sc.sx(sc.x1), sc.sz(0));
            ctx.stroke();
            ctx.setLineDash([]);
            // k-vectors (directions only), anchored near the interface
            const L = 0.9;
            const xc = sc.x0 + 0.5 * (sc.x1 - sc.x0);
            const zc = -0.08;
            const [si, ci] = [s.sin1, s.cos1];
            drawArrow(ctx, sc.sx(xc - L * si), sc.sz(zc - L * ci), sc.sx(xc), sc.sz(zc), colors.s, 2.5, 10);
            drawArrow(ctx, sc.sx(xc), sc.sz(zc), sc.sx(xc + L * si), sc.sz(zc - L * ci), colors.s, 2.5, 10);
            drawLabel(ctx, "kₑ", sc.sx(xc - L * si) - 6, sc.sz(zc - L * ci), colors, { align: "right", bold: true });
            drawLabel(ctx, "kᵣ", sc.sx(xc + L * si) + 6, sc.sz(zc - L * ci), colors, { bold: true });
            if (!s.total) {
              const st = s.sinT;
              const ct = Math.sqrt(Math.max(0, 1 - st * st));
              drawArrow(ctx, sc.sx(xc), sc.sz(0.08), sc.sx(xc + L * st), sc.sz(0.08 + L * ct), colors.s, 2.5, 10);
              drawLabel(ctx, "kₜ", sc.sx(xc + L * st) + 6, sc.sz(0.08 + L * ct), colors, { bold: true });
            } else {
              drawLabel(ctx, "evaneszent", sc.sx(xc) + 8, sc.sz(0.9), colors, { bold: true });
            }
            drawLabel(ctx, `Medium 1 (n₁ = ${fmt(n1, 3)})`, sc.left + 8, sc.top + 14, colors, { size: 12 });
            drawLabel(ctx, `Medium 2 (n₂ = ${fmt(n2, 3)})`, sc.left + 8, sc.sz(Z_DOMAIN[1]) - 14, colors, { size: 12 });
          }}
        />
        <div className="flex flex-col gap-1">
          <ZProfile
            height={320}
            zDomain={Z_DOMAIN}
            xMax={R}
            xLabel={`|${compLabel.split(" ")[0]}| / E₀`}
            zLabel="z / λ₁"
            marks={[0]}
            ariaLabel="Betrag des Feldes über z"
            curves={[{ f: (z) => abs(field(0, z, s)), color: "var(--c-e)", label: "Betrag" }]}
          />
        </div>
      </div>
      <Legend
        items={[
          { label: "Grenzfläche z = 0", color: "var(--fg)", dash: true },
          { label: "Ausbreitungsrichtungen", color: "var(--c-s)" },
          { label: "rechts: Amplitude |E(z)| (Einhüllende)", color: "var(--c-e)" },
        ]}
      />
      <Controls cols={3}>
        <Slider label={<M>{String.raw`\Theta_1`}</M>} value={thetaDeg} onChange={setThetaDeg} min={0} max={89} step={0.5} format={(v) => fmtDeg(v, 1)} />
        <Slider label={<M>{String.raw`n_1`}</M>} value={n1} onChange={setN1} min={1} max={2.5} step={0.01} format={(v) => fmt(v, 3)} />
        <Slider label={<M>{String.raw`n_2`}</M>} value={n2} onChange={setN2} min={1} max={2.5} step={0.01} format={(v) => fmt(v, 3)} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`\Theta_2`}</M>, value: s.total ? "Totalreflexion" : fmtDeg(Math.asin(s.sinT) / DEG, 1) },
            { label: <M>{String.raw`|\Gamma_{${pol}}|`}</M>, value: fmtFixed(abs(s.G), 3) },
            { label: <M>{String.raw`\varphi_{${pol}}`}</M>, value: fmtDeg(phase(s.G) / DEG, 1) },
            { label: <M>{String.raw`|T_{${pol}}|`}</M>, value: fmtFixed(abs(s.T), 3) },
          ]}
        />
      </div>
    </div>
  );
}
