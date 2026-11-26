"use client";

/**
 * REFERENCE PATTERNS for chapter authors (rendered on the hidden /werkstatt page).
 * Copy the structure, not the physics: each chapter must use its own Skriptum equations.
 */

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { FieldMap } from "@/components/viz/FieldMap";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Controls, Legend, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { C0 } from "@/lib/constants";

/** Pattern 1: animated Plot + sliders + readout. e_x(z,t) = E0 cos(ωt − kz)  (Gl. 3.13) */
export function ExampleTravelingWave() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [f, setF] = useState(1e9);
  const [er, setEr] = useState(1);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const v = C0 / Math.sqrt(er); // Gl. 3.11 with µ = µ0
  const lambda = v / f; // Gl. 3.14
  const k = (2 * Math.PI) / lambda;
  const wt = 2 * Math.PI * 0.5 * t; // slow-motion: one period every 2 s of animation time

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Plot
        height={240}
        x={{ domain: [0, 3], label: "z in m" }}
        y={{ domain: [-1.2, 1.2], label: "eₓ / E₀" }}
        series={[{ fn: (z) => Math.cos(wt - k * z), color: "var(--c-e)", label: "eₓ(z, t)" }]}
        hoverFormatX={(z) => `${fmt(z, 3)} m`}
      >
        {({ sx, sy }) => (
          // annotate one wavelength
          <g>
            <line x1={sx(0)} x2={sx(lambda)} y1={sy(1.1)} y2={sy(1.1)} style={{ stroke: "var(--fg-2)" }} />
            <text x={sx(lambda / 2)} y={sy(1.1) - 5} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg-2)" }}>
              λ
            </text>
          </g>
        )}
      </Plot>
      <Controls>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e8} max={3e9} log format={(x) => fmtSI(x, "Hz")} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={10} step={0.1} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: <M>{String.raw`v`}</M>, value: fmtSI(v, "m/s") },
            { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lambda, "m") },
          ]}
        />
      </div>
    </div>
  );
}

/** Pattern 2: FieldMap with an overlay (interface line + labelled arrow), Segmented control. */
export function ExampleFieldMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"inst" | "mag">("inst");
  const { t } = useAnimationTime({ playing: true, speed: 1, ref });
  const wt = Math.PI * t;

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "inst", label: "Momentanwert" },
          { value: "mag", label: "Betrag" },
        ]}
      />
      <FieldMap
        height={260}
        xDomain={[0, 4]}
        yDomain={[-1, 1]}
        xLabel="z / λ"
        yLabel="x / λ"
        colormap={mode === "inst" ? "diverging" : "sequential"}
        range={mode === "inst" ? [-2, 2] : [0, 2]}
        colorbarLabel=""
        value={(z, x) => {
          // two plane waves crossing (pure illustration of the API)
          const a = Math.cos(wt - 2 * Math.PI * (z * 0.8 + x * 0.6));
          const b = Math.cos(wt - 2 * Math.PI * (z * 0.8 - x * 0.6));
          return mode === "inst" ? a + b : Math.abs(2 * Math.cos(2 * Math.PI * x * 0.6));
        }}
        overlay={(ctx, s) => {
          ctx.strokeStyle = s.colors.fg;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(s.sx(0), s.sy(0));
          ctx.lineTo(s.sx(4), s.sy(0));
          ctx.stroke();
          ctx.setLineDash([]);
          drawArrow(ctx, s.sx(0.3), s.sy(0.6), s.sx(1.1), s.sy(0.6), s.colors.s, 2.5);
          drawLabel(ctx, "Ausbreitung", s.sx(1.15), s.sy(0.6), s.colors, { color: s.colors.fg });
        }}
      />
      <Legend items={[{ label: "Symmetrieebene x = 0", color: "var(--fg)", dash: true }, { label: "Ausbreitungsrichtung", color: "var(--c-s)" }]} />
    </div>
  );
}
