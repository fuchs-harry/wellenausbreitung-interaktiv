"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Canvas2D, drawArrow, drawLabel, type Canvas2DInfo } from "@/components/viz/Canvas2D";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { db20, deg2rad, seededRandom } from "@/lib/math";
import { fmt, fmtDb, fmtFixed, fmtSI } from "@/lib/format";
import { rayleighFactor, roughnessArg, wavelength, wavenumber } from "./physics";

/* Zeichen-Profil der rauen Fläche (nur Illustration): Summe von Sinus-Anteilen mit festen
   Zufallsphasen, auf Effektivwert 1 normiert; x in Einheiten von λ. */
const MODES = (() => {
  const rnd = seededRandom(1042);
  const m = Array.from({ length: 14 }, () => ({ k: 2 * Math.PI * (0.5 + 1.8 * rnd()), ph: 2 * Math.PI * rnd(), a: 0.4 + rnd() }));
  const norm = Math.sqrt(m.reduce((s, q) => s + (q.a * q.a) / 2, 0));
  return m.map((q) => ({ ...q, a: q.a / norm }));
})();
const profile = (xl: number) => MODES.reduce((s, q) => s + q.a * Math.sin(q.k * xl + q.ph), 0);

const SPAN = 8; // gezeichnete Breite in Wellenlängen

function drawSketch(ctx: CanvasRenderingContext2D, { w, h, colors }: Canvas2DInfo, sOverL: number, theta: number, rho: number) {
  const lamPx = w / SPAN;
  const y0 = h - 46;
  const cx = w / 2;
  const yAt = (xpx: number) => y0 - sOverL * lamPx * profile(xpx / lamPx);

  // Boden
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 2) ctx.lineTo(x, yAt(x));
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = colors.conductor;
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.fg2;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, yAt(0));
  for (let x = 2; x <= w; x += 2) ctx.lineTo(x, yAt(x));
  ctx.stroke();

  // mittlere Höhe und ±σ
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = colors.fg3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(w, y0);
  ctx.stroke();
  ctx.setLineDash([]);
  const sp = sOverL * lamPx;
  const bx = w - 22;
  if (sp > 2) {
    drawArrow(ctx, bx, y0, bx, y0 - sp, colors.fg, 1.5, 6);
    drawArrow(ctx, bx, y0, bx, y0 + sp, colors.fg, 1.5, 6);
  }
  drawLabel(ctx, "±σ", bx - 6, y0 - Math.max(sp, 6) - 10, colors, { align: "center", size: 12 });

  // λ-Maßstab
  ctx.strokeStyle = colors.fg;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, h - 14);
  ctx.lineTo(14 + lamPx, h - 14);
  ctx.moveTo(14, h - 19);
  ctx.lineTo(14, h - 9);
  ctx.moveTo(14 + lamPx, h - 19);
  ctx.lineTo(14 + lamPx, h - 9);
  ctx.stroke();
  drawLabel(ctx, "λ", 14 + lamPx / 2, h - 26, colors, { align: "center", size: 13 });

  // Normale und Strahlen
  const yc = y0;
  const L = Math.min(y0 - 18, w * 0.42);
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = colors.fg3;
  ctx.beginPath();
  ctx.moveTo(cx, yc);
  ctx.lineTo(cx, yc - L);
  ctx.stroke();
  ctx.setLineDash([]);
  const sx = Math.sin(theta);
  const sy = Math.cos(theta);
  drawArrow(ctx, cx - L * sx, yc - L * sy, cx - 3 * sx, yc - 3 * sy, colors.s, 2.5);
  drawLabel(ctx, "einfallend", cx - L * sx + 6, yc - L * sy - 8, colors, { size: 12, color: colors.fg2 });
  // diffuse Anteile (qualitativ)
  const diff = 1 - rho;
  if (diff > 0.02) {
    ctx.globalAlpha = Math.min(1, 0.15 + diff);
    for (const a of [-62, -38, -14, 8, 52, 72]) {
      const ar = deg2rad(a);
      drawArrow(ctx, cx, yc, cx + 0.45 * L * Math.sin(ar), yc - 0.45 * L * Math.cos(ar), colors.fg3, 1.5, 6);
    }
    ctx.globalAlpha = 1;
    drawLabel(ctx, "diffus", cx - 0.45 * L * Math.sin(deg2rad(62)) - 4, yc - 0.45 * L * Math.cos(deg2rad(62)) - 8, colors, {
      align: "right",
      size: 12,
      color: colors.fg2,
    });
  }
  // spiegelnd reflektierter Anteil: Strichstärke und Deckkraft ∝ Γ_rauh/Γ_glatt
  ctx.globalAlpha = 0.25 + 0.75 * rho;
  drawArrow(ctx, cx, yc, cx + L * rho * sx + 1e-3, yc - L * rho * sy, colors.s, 1 + 2.5 * rho);
  ctx.globalAlpha = 1;
  drawLabel(ctx, "spiegelnd", cx + L * Math.max(rho, 0.35) * sx + 6, yc - L * Math.max(rho, 0.35) * sy - 8, colors, {
    size: 12,
    color: colors.fg2,
  });
  // Winkel Θe
  ctx.strokeStyle = colors.fg2;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, yc, 30, -Math.PI / 2 - theta, -Math.PI / 2);
  ctx.stroke();
  drawLabel(ctx, "Θₑ", cx - 38 * Math.sin(theta / 2) - 4, yc - 40 * Math.cos(theta / 2), colors, { align: "right", size: 12 });
}

/** Rayleigh-Rauhigkeitsfaktor Γ_rauh/Γ_glatt nach Gl. (10.1). */
export function RoughSurface() {
  const [sigma, setSigma] = useState(3e-3);
  const [f, setF] = useState(10e9);
  const [thetaDeg, setThetaDeg] = useState(30);

  const lam = wavelength(f);
  const k = wavenumber(f);
  const th = deg2rad(thetaDeg);
  const sOverL = sigma / lam;
  const rho = rayleighFactor(k, sigma, th);
  const arg = roughnessArg(k, sigma, th);
  // Kurven über σ/λ: k σ = 2π · (σ/λ)
  const factorOver = (q: number, t: number) => rayleighFactor(2 * Math.PI, q, t);

  return (
    <div className="flex flex-col gap-4">
      <Canvas2D
        height={190}
        ariaLabel="Skizze: raue Oberfläche mit Höhenschwankung σ, einfallender Strahl unter Θe, spiegelnd reflektierter und diffus gestreuter Anteil"
        draw={(ctx, info) => drawSketch(ctx, info, Math.min(sOverL, 0.6), th, rho)}
      />
      <Plot
        height={260}
        ariaLabel="Rayleigh-Rauhigkeitsfaktor über σ/λ für den gewählten Einfallswinkel und für senkrechten Einfall"
        x={{ domain: [0, 0.4], label: "σ / λ" }}
        y={{ domain: [0, 1.05], label: "Γ_rauh / Γ_glatt" }}
        series={[
          { fn: (q) => factorOver(q, th), color: "var(--c-1)", label: `Θₑ = ${fmtFixed(thetaDeg, 0)}°` },
          { fn: (q) => factorOver(q, 0), color: "var(--c-2)", dash: "6 4", label: "Θₑ = 0° (senkrecht)" },
        ]}
        markers={sOverL <= 0.4 ? [{ x: sOverL, y: rho, color: "var(--c-1)" }] : []}
        hoverFormatX={(q) => fmt(q, 3)}
        hoverFormatY={(y) => fmt(y, 3)}
      />
      <Controls cols={3}>
        <Slider label="Rauigkeit σ" value={sigma} onChange={setSigma} min={0} max={0.02} step={1e-4} format={(v) => `${fmtFixed(v * 1000, 1)} mm`} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={3e8} max={3e10} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label={<M>{String.raw`\Theta_e`}</M>} value={thetaDeg} onChange={setThetaDeg} min={0} max={89} step={1} format={(v) => `${fmtFixed(v, 0)}°`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`\sigma/\lambda`}</M>, value: fmt(sOverL, 3) },
          { label: <M>{String.raw`k\sigma\cos\Theta_e`}</M>, value: fmt(arg, 3) },
          { label: <M>{String.raw`\Gamma_\mathrm{rauh}/\Gamma_\mathrm{glatt}`}</M>, value: `${fmtFixed(rho, 3)} (${fmtDb(db20(Math.max(rho, 1e-12)), 1)})` },
        ]}
      />
    </div>
  );
}
