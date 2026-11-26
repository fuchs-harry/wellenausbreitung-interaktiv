"use client";

import { useState } from "react";
import { Canvas2D, drawLabel } from "@/components/viz/Canvas2D";
import { Controls, Legend, Readout, Segmented, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { fG, lambdaG, modePattern, XBAND } from "./physics";
import { centredArrow, heatRect, modeName, wallFrame } from "./draw";

const IDX = [0, 1, 2, 3].map((v) => ({ value: v, label: String(v) }));

export function ModeExplorer() {
  const [type, setType] = useState<"TE" | "TM">("TE");
  const [m, setM] = useState(1);
  const [n, setN] = useState(0);
  const [a, setA] = useState(XBAND.a);
  const [b, setB] = useState(XBAND.b);
  const [showE, setShowE] = useState(true);
  const [showH, setShowH] = useState(true);

  const valid = type === "TE" ? m > 0 || n > 0 : m > 0 && n > 0;
  const name = modeName(type, m, n);
  const longName = type === "TE" ? "H_z" : "E_z";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label="Wellentyp" value={type} onChange={setType} options={[{ value: "TE", label: "TE (H-Welle)" }, { value: "TM", label: "TM (E-Welle)" }]} />
        <Segmented label="m" value={m} onChange={setM} options={IDX} />
        <Segmented label="n" value={n} onChange={setN} options={IDX} />
      </div>
      <Canvas2D
        height={280}
        ariaLabel={`Querschnitt des Rechteckhohlleiters mit dem transversalen Feldbild der Mode ${name}`}
        draw={(ctx, { w, h, colors }) => {
          const L = 34, R = 16, T = 30, B = 28;
          const pw = w - L - R;
          const ph = h - T - B;
          const s = Math.min(pw / a, ph / b);
          const rw = a * s;
          const rh = b * s;
          const x0 = L + (pw - rw) / 2;
          const y0 = T + (ph - rh) / 2;

          if (valid) {
            heatRect(ctx, colors, x0, y0, rw, rh, (u, v) => modePattern(type, m, n, a, b, u * a, v * b).l * 0.8, 3);
          } else {
            ctx.fillStyle = colors.surface2;
            ctx.fillRect(x0, y0, rw, rh);
          }
          wallFrame(ctx, colors, x0, y0, rw, rh, 5);

          // coordinate system as on S. 115: x to the right, y downward, z into the page
          const ax = x0 - 5;
          const ay = y0 - 16;
          ctx.strokeStyle = colors.fg2;
          ctx.fillStyle = colors.fg2;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + 34, ay);
          ctx.moveTo(ax - 14, y0 - 5);
          ctx.lineTo(ax - 14, y0 + 26);
          ctx.stroke();
          drawLabel(ctx, "x", ax + 38, ay, colors, { size: 12, color: colors.fg2 });
          drawLabel(ctx, "y", ax - 14, y0 + 34, colors, { size: 12, color: colors.fg2, align: "center" });
          drawLabel(ctx, "z ⊗", ax - 22, ay, colors, { size: 11, color: colors.fg2 });
          drawLabel(ctx, `a = ${fmt(a * 1e3, 4)} mm`, x0 + rw / 2, y0 + rh + 17, colors, { size: 11, color: colors.fg2, align: "center" });
          drawLabel(ctx, `b = ${fmt(b * 1e3, 4)} mm`, x0 + rw - 2, y0 - 16, colors, { size: 11, color: colors.fg2, align: "right" });

          if (!valid) {
            drawLabel(ctx, `${name}: alle Feldkomponenten verschwinden`, x0 + rw / 2, y0 + rh / 2, colors, { align: "center", size: 13 });
            return;
          }
          const nx = Math.max(4, Math.round(rw / 26));
          const ny = Math.max(2, Math.round(rh / 26));
          const cw = rw / nx;
          const chh = rh / ny;
          const pts: { px: number; py: number; f: ReturnType<typeof modePattern> }[] = [];
          let eMax = 0;
          let hMax = 0;
          for (let i = 0; i < nx; i++)
            for (let j = 0; j < ny; j++) {
              const f = modePattern(type, m, n, a, b, ((i + 0.5) / nx) * a, ((j + 0.5) / ny) * b);
              eMax = Math.max(eMax, Math.hypot(f.ex, f.ey));
              hMax = Math.max(hMax, Math.hypot(f.hx, f.hy));
              pts.push({ px: x0 + (i + 0.5) * cw, py: y0 + (j + 0.5) * chh, f });
            }
          const len = 0.85 * Math.min(cw, chh);
          for (const p of pts) {
            if (showE && eMax > 0) centredArrow(ctx, p.px, p.py, (p.f.ex / eMax) * len, (p.f.ey / eMax) * len, colors.e, 1.8, colors.surface);
            if (showH && hMax > 0) centredArrow(ctx, p.px, p.py, (p.f.hx / hMax) * len, (p.f.hy / hMax) * len, colors.h, 1.8, colors.surface);
          }
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Legend
          items={[
            { label: "E (transversal)", color: "var(--c-e)" },
            { label: "H (transversal)", color: "var(--c-h)" },
            { label: `Farbe: ${longName} (rot > 0, blau < 0)`, color: "var(--div-pos)" },
          ]}
        />
        <div className="flex gap-4">
          <Toggle checked={showE} onChange={setShowE} label="E" />
          <Toggle checked={showH} onChange={setShowH} label="H" />
        </div>
      </div>
      <Controls>
        <Slider label="Breite a" value={a} onChange={setA} min={5e-3} max={50e-3} step={0.1e-3} format={(x) => fmtSI(x, "m")} />
        <Slider label="Höhe b" value={b} onChange={setB} min={5e-3} max={50e-3} step={0.1e-3} format={(x) => fmtSI(x, "m")} />
      </Controls>
      <Readout
        items={[
          { label: "Mode", value: valid ? name : `${name} (existiert nicht)` },
          { label: <M>{String.raw`\lambda_{\mathrm G,mn}`}</M>, value: valid ? fmtSI(lambdaG(m, n, a, b), "m") : "–" },
          { label: <M>{String.raw`f_{\mathrm G,mn}`}</M>, value: valid ? fmtSI(fG(m, n, a, b), "Hz") : "–" },
          { label: "Halbwellen in x / y", value: `${m} / ${n}` },
        ]}
      />
    </div>
  );
}
