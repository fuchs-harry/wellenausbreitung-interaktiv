"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { Controls, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { rad2deg } from "@/lib/math";
import { fmt, fmtDeg } from "@/lib/format";
import { lossyEta, lossyGamma, quasiConductor, quasiDielectric } from "./physics";

const SD: [number, number] = [1e-3, 1e3];
const sTicks = [1e-3, 1e-2, 1e-1, 1, 10, 100, 1000];
const sFmt = (v: number) => (v >= 1 ? fmt(v) : v === 0.1 ? "0,1" : v === 0.01 ? "0,01" : "10⁻³");
const yFmt = (v: number) => (v >= 1 ? fmt(v) : `10${["⁻¹", "⁻²", "⁻³", "⁻⁴"][Math.round(-Math.log10(v)) - 1] ?? ""}`);

/** S. 38 approximations, each in its own range (Quasidielektrikum s < 1, Quasileiter s > 1) */
const approx = (key: "R" | "X" | "alpha" | "beta") => (s: number) => (s < 1 ? quasiDielectric(s)[key] : s > 1 ? quasiConductor(s)[key] : NaN);

/** Gl. (3.19)–(3.22) normalised to η_E, k_E as functions of s = σ/(εω); complex-plane picture of S. 38. */
export function LossFactor() {
  const [s, setS] = useState(0.1);
  const [showApprox, setShowApprox] = useState(true);

  const eta = lossyEta(s, 1); // Gl. (3.21) / η_E
  const gam = lossyGamma(s, 1); // Gl. (3.22) / k_E
  const argEta = Math.atan2(eta.X, eta.R);
  const argGam = Math.atan2(gam.beta, gam.alpha);
  const regime = s <= 0.1 ? "Quasidielektrikum (s ≪ 1, Q ≫ 1)" : s >= 10 ? "Quasileiter (s ≫ 1, Q ≪ 1)" : "Übergangsbereich (s ≈ 1)";

  const dash = "5 4";
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Plot
          height={270}
          x={{ domain: SD, log: true, ticks: sTicks, tickFormat: sFmt, label: "s = σ/(εω)" }}
          y={{ domain: [1e-4, 1e2], log: true, tickFormat: yFmt, label: "normiert auf k_E" }}
          series={[
            { fn: (x) => lossyGamma(x, 1).alpha, color: "var(--c-1)", label: "α/k_E", width: 2.5 },
            { fn: (x) => lossyGamma(x, 1).beta, color: "var(--c-2)", label: "β/k_E", width: 2.5 },
            ...(showApprox
              ? [
                  { fn: approx("alpha"), color: "var(--c-1)", dash, width: 1.5, label: "Näherungen S. 38", noHover: true },
                  { fn: approx("beta"), color: "var(--c-2)", dash, width: 1.5, noHover: true },
                ]
              : []),
          ]}
          vlines={[{ at: s, color: "var(--fg-2)" }]}
          markers={[
            { x: s, y: gam.alpha, color: "var(--c-1)", r: 4 },
            { x: s, y: gam.beta, color: "var(--c-2)", r: 4 },
          ]}
          hoverFormatX={(x) => `s = ${fmt(x, 3)}`}
          hoverFormatY={(y) => fmt(y, 3)}
          ariaLabel="Dämpfungs- und Phasenkonstante, normiert auf k_E, über dem Verlustfaktor s, doppelt logarithmisch."
        />
        <Plot
          height={270}
          x={{ domain: SD, log: true, ticks: sTicks, tickFormat: sFmt, label: "s = σ/(εω)" }}
          y={{ domain: [1e-4, 1e1], log: true, tickFormat: yFmt, label: "normiert auf η_E" }}
          series={[
            { fn: (x) => lossyEta(x, 1).R, color: "var(--c-3)", label: "R/η_E", width: 2.5 },
            { fn: (x) => lossyEta(x, 1).X, color: "var(--c-4)", label: "X/η_E", width: 2.5 },
            ...(showApprox
              ? [
                  { fn: approx("R"), color: "var(--c-3)", dash, width: 1.5, label: "Näherungen S. 38", noHover: true },
                  { fn: approx("X"), color: "var(--c-4)", dash, width: 1.5, noHover: true },
                ]
              : []),
          ]}
          vlines={[{ at: s, color: "var(--fg-2)" }]}
          markers={[
            { x: s, y: eta.R, color: "var(--c-3)", r: 4 },
            { x: s, y: eta.X, color: "var(--c-4)", r: 4 },
          ]}
          hoverFormatX={(x) => `s = ${fmt(x, 3)}`}
          hoverFormatY={(y) => fmt(y, 3)}
          ariaLabel="Real- und Imaginärteil des Feldwellenwiderstands, normiert auf η_E, über dem Verlustfaktor s."
        />
      </div>
      <Controls>
        <Slider label={<>Verlustfaktor <M>{String.raw`s = 1/Q = \tan\theta`}</M></>} value={s} onChange={setS} min={1e-3} max={1e3} log format={(v) => fmt(v, 3)} />
        <div className="flex items-end">
          <Toggle checked={showApprox} onChange={setShowApprox} label="Näherungen Quasidielektrikum / Quasileiter (S. 38)" />
        </div>
      </Controls>
      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[240px_1fr]">
        <Canvas2D
          height={220}
          ariaLabel="Komplexe Ebene: Richtung von η und von jk_z; beide liegen symmetrisch zur 45°-Geraden."
          draw={(ctx, { w, h, colors }) => {
            const ox = 34;
            const oy = h - 28;
            const L = Math.min(w - ox - 20, oy - 16);
            drawArrow(ctx, ox, oy, ox + L + 8, oy, colors.axis, 1.2, 7);
            drawArrow(ctx, ox, oy, ox, oy - L - 8, colors.axis, 1.2, 7);
            drawLabel(ctx, "reell", ox + L - 20, oy + 14, colors, { color: colors.fg3, size: 11 });
            drawLabel(ctx, "imag.", ox + 6, oy - L - 4, colors, { color: colors.fg3, size: 11 });
            ctx.strokeStyle = colors.grid;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + L * 0.9, oy - L * 0.9);
            ctx.stroke();
            ctx.setLineDash([]);
            drawLabel(ctx, "45°", ox + L * 0.9 + 2, oy - L * 0.9, colors, { color: colors.fg3, size: 11 });
            const r = L * 0.85;
            drawArrow(ctx, ox, oy, ox + r * Math.cos(argEta), oy - r * Math.sin(argEta), colors.series[2], 2.5, 9);
            drawLabel(ctx, "η", ox + r * Math.cos(argEta) + 6, oy - r * Math.sin(argEta) - 6, colors, { color: colors.series[2], size: 14, bold: true });
            drawArrow(ctx, ox, oy, ox + r * Math.cos(argGam), oy - r * Math.sin(argGam), colors.series[0], 2.5, 9);
            drawLabel(ctx, "jk_z", ox + r * Math.cos(argGam) + 6, oy - r * Math.sin(argGam) - 4, colors, { color: colors.series[0], size: 13, bold: true });
          }}
        />
        <Readout
          items={[
            { label: "Bereich", value: regime },
            { label: <M>{String.raw`Q = 1/s`}</M>, value: fmt(1 / s, 3) },
            { label: <M>{String.raw`\arg\eta`}</M>, value: fmtDeg(rad2deg(argEta), 1) },
            { label: <M>{String.raw`\arg(jk_z)`}</M>, value: fmtDeg(rad2deg(argGam), 1) },
            { label: <M>{String.raw`\alpha/k_E`}</M>, value: fmt(gam.alpha, 3) },
            { label: <M>{String.raw`\beta/k_E`}</M>, value: fmt(gam.beta, 3) },
            { label: <M>{String.raw`R/\eta_E`}</M>, value: fmt(eta.R, 3) },
            { label: <M>{String.raw`X/\eta_E`}</M>, value: fmt(eta.X, 3) },
          ]}
        />
      </div>
    </div>
  );
}
