"use client";

import { useRef, useState } from "react";
import { Canvas2D, drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtDeg } from "@/lib/format";
import { clamp, rad2deg, deg2rad } from "@/lib/math";
import { electricBoundary, magneticBoundary } from "./physics";

type Mode = "el" | "mag";
type View = "field" | "flux";

/**
 * Feldvektoren an der Grenzfläche zweier Dielektrika (Normale n von Medium 2 nach Medium 1).
 * Elektrisch:  E_t1 = E_t2 (2.29),  ε1 E_n1 − ε2 E_n2 = ρ_S (2.31),  D = εE (Folie 4)
 * Magnetisch:  H_t1 = H_t2 (2.30, K = 0),  μ1 H_n1 = μ2 H_n2 (2.32),  B = µH (Folie 4)
 * Feld in Medium 1 vorgegeben (|E1| bzw. |H1| = 1, Winkel α1 zur Normalen), Medium 2 daraus berechnet.
 */
export function BoundaryConditions() {
  const [mode, setMode] = useState<Mode>("el");
  const [view, setView] = useState<View>("field");
  const [r1, setR1] = useState(1);
  const [r2, setR2] = useState(4);
  const [alphaDeg, setAlphaDeg] = useState(50);
  const [rho, setRho] = useState(0); // ρ_S / (ε0 |E1|)

  const t1 = Math.sin(deg2rad(alphaDeg));
  const n1 = Math.cos(deg2rad(alphaDeg));
  const rhoUsed = mode === "el" ? rho : 0;
  const { t2, n2 } =
    mode === "el"
      ? (({ Et2, En2 }) => ({ t2: Et2, n2: En2 }))(electricBoundary(t1, n1, r1, r2, rhoUsed))
      : (({ Ht2, Hn2 }) => ({ t2: Ht2, n2: Hn2 }))(magneticBoundary(t1, n1, r1, r2));
  // Flussdichte normiert: D/ε0 = ε_r E bzw. B/µ0 = µ_r H
  const f1 = view === "flux" ? r1 : 1;
  const f2 = view === "flux" ? r2 : 1;
  const v1 = { t: f1 * t1, n: f1 * n1 };
  const v2 = { t: f2 * t2, n: f2 * n2 };

  const sym = mode === "el" ? (view === "field" ? "E" : "D") : view === "field" ? "H" : "B";
  const mat = mode === "el" ? "ε" : "µ";
  const alpha2 = rad2deg(Math.atan2(t2, n2));

  const eqLines =
    mode === "el"
      ? view === "field"
        ? ["Eₜ₁ = Eₜ₂   (2.29)", "ε₁Eₙ₁ − ε₂Eₙ₂ = ρₛ   (2.31)"]
        : ["Dₙ₁ − Dₙ₂ = ρₛ   (2.31)", "Dₜ = εEₜ springt"]
      : view === "field"
        ? ["Hₜ₁ = Hₜ₂   (2.30)", "µ₁Hₙ₁ = µ₂Hₙ₂   (2.32)"]
        : ["Bₙ₁ = Bₙ₂   (2.32)", "Bₜ = µHₜ springt"];

  const handlePointer = (type: string, x: number, y: number, w: number, h: number) => {
    if (type !== "down" && type !== "move") return;
    const y0 = h / 2;
    if (y >= y0 - 4) return;
    const a = rad2deg(Math.atan2(x - w / 2, y0 - y));
    setAlphaDeg(Math.round(clamp(a, -85, 85)));
  };
  // Canvas-Größe für die Zeigerinteraktion merken (wird in draw gesetzt)
  const size = useRef({ w: 640, h: 320 });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { value: "el", label: "elektrisch (ε)" },
            { value: "mag", label: "magnetisch (µ)" },
          ]}
        />
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "field", label: mode === "el" ? "Feldstärke E" : "Feldstärke H" },
            { value: "flux", label: mode === "el" ? "Flussdichte D" : "Flussdichte B" },
          ]}
        />
      </div>
      <Canvas2D
        height={320}
        ariaLabel={`Feldvektor ${sym} in Medium 1 unter ${fmt(alphaDeg, 3)} Grad zur Normalen und der daraus folgende Vektor in Medium 2 unter ${fmt(alpha2, 3)} Grad; Zerlegung in Tangential- und Normalkomponente`}
        onPointer={(type, x, y) => handlePointer(type, x, y, size.current.w, size.current.h)}
        draw={(ctx, { w, h, colors }) => {
          size.current.w = w;
          size.current.h = h;
          const x0 = w / 2;
          const y0 = h / 2;
          ctx.fillStyle = colors.medium1;
          ctx.fillRect(0, 0, w, y0);
          ctx.fillStyle = colors.medium2;
          ctx.fillRect(0, y0, w, h - y0);
          ctx.strokeStyle = colors.fg2;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, y0);
          ctx.lineTo(w, y0);
          ctx.stroke();
          drawLabel(ctx, `Medium 1: ${mat}ᵣ₁ = ${fmt(r1, 3)}`, 10, 16, colors, { color: colors.fg2, size: 12 });
          drawLabel(ctx, `Medium 2: ${mat}ᵣ₂ = ${fmt(r2, 3)}`, 10, h - 14, colors, { color: colors.fg2, size: 12 });
          eqLines.forEach((s, i) => drawLabel(ctx, s, w - 10, 16 + 17 * i, colors, { align: "right", size: 12 }));
          if (mode === "el" && rhoUsed !== 0) drawLabel(ctx, "ρₛ ≠ 0 auf der Grenzfläche", w - 10, y0 - 12, colors, { align: "right", size: 12, color: colors.fg2 });
          // Normale n (von 2 nach 1)
          drawArrow(ctx, 28, y0, 28, y0 - 34, colors.fg2, 1.5, 7);
          drawLabel(ctx, "n", 36, y0 - 30, colors, { color: colors.fg2, size: 13, bold: true });

          const col = mode === "el" ? colors.e : colors.h;
          const base = Math.min(w * 0.36, h * 0.4);
          const L = base / Math.max(Math.hypot(v1.t, v1.n), Math.hypot(v2.t, v2.n), 1e-9);
          // Vektor 1: von O in Medium 1 hinein
          const tip1 = [x0 + L * v1.t, y0 - L * v1.n] as const;
          // Vektor 2: liegt immer in Medium 2 (bei n2 ≥ 0 zeigt er auf O zu, sonst von O weg)
          const s2 = v2.n >= 0 ? ([x0 - L * v2.t, y0 + L * v2.n] as const) : ([x0, y0] as const);
          const e2 = v2.n >= 0 ? ([x0, y0] as const) : ([x0 + L * v2.t, y0 - L * v2.n] as const);
          const yN2 = v2.n >= 0 ? s2[1] : e2[1];

          // Komponenten (gestrichelt): Normalkomponenten auf der Senkrechten durch O, Tangentialkomponenten waagrecht
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0, tip1[1]);
          ctx.lineTo(tip1[0], tip1[1]);
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0, yN2);
          ctx.lineTo(v2.n >= 0 ? s2[0] : e2[0], yN2);
          ctx.stroke();
          ctx.setLineDash([]);
          drawLabel(ctx, `${sym}ₙ₁`, x0 - 6, (y0 + tip1[1]) / 2, colors, { color: col, align: "right", size: 12 });
          drawLabel(ctx, `${sym}ₜ₁`, (x0 + tip1[0]) / 2, tip1[1] - 10, colors, { color: col, align: "center", size: 12 });
          drawLabel(ctx, `${sym}ₙ₂`, x0 + 6, (y0 + yN2) / 2, colors, { color: col, size: 12 });
          drawLabel(ctx, `${sym}ₜ₂`, (x0 + (v2.n >= 0 ? s2[0] : e2[0])) / 2, yN2 + 12, colors, { color: col, align: "center", size: 12 });

          drawArrow(ctx, x0, y0, tip1[0], tip1[1], col, 3, 10);
          drawArrow(ctx, s2[0], s2[1], e2[0], e2[1], col, 3, 10);
          drawLabel(ctx, `${sym}₁`, tip1[0] + (v1.t >= 0 ? 8 : -8), tip1[1], colors, { color: col, bold: true, align: v1.t >= 0 ? "left" : "right", size: 14 });
          const lab2 = v2.n >= 0 ? s2 : e2;
          drawLabel(ctx, `${sym}₂`, lab2[0] + (v2.t >= 0 ? -8 : 8), lab2[1], colors, { color: col, bold: true, align: v2.t >= 0 ? "right" : "left", size: 14 });
          ctx.fillStyle = colors.fg;
          ctx.beginPath();
          ctx.arc(x0, y0, 3, 0, Math.PI * 2);
          ctx.fill();
        }}
      />
      <p className="-mt-2 text-xs text-fg-3">Tipp: In Medium 1 klicken oder ziehen, um die Richtung des vorgegebenen Feldes zu ändern.</p>
      <Controls cols={2}>
        <Slider label={<M>{mode === "el" ? String.raw`\varepsilon_{r1}` : String.raw`\mu_{r1}`}</M>} value={r1} onChange={setR1} min={1} max={10} step={0.1} format={(v) => fmt(v, 3)} />
        <Slider label={<M>{mode === "el" ? String.raw`\varepsilon_{r2}` : String.raw`\mu_{r2}`}</M>} value={r2} onChange={setR2} min={1} max={10} step={0.1} format={(v) => fmt(v, 3)} />
        <Slider label={<span>Winkel <M>{String.raw`\alpha_1`}</M> des Feldes in Medium 1 zur Normalen</span>} value={alphaDeg} onChange={setAlphaDeg} min={-85} max={85} step={1} format={(v) => fmtDeg(v, 0)} />
        {mode === "el" ? (
          <Slider
            label={<span>Flächenladung <M>{String.raw`\rho_S / (\varepsilon_0 |E_1|)`}</M></span>}
            value={rho}
            onChange={setRho}
            min={-3}
            max={3}
            step={0.1}
            format={(v) => fmt(v, 2)}
          />
        ) : (
          <div className="self-center text-sm text-fg-3">Keine „magnetische Ladungsdichte“ (Folie 15), im Dielektrikum K = 0.</div>
        )}
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`${sym}_{t1} \,/\, ${sym}_{t2}`}</M>, value: `${fmt(v1.t, 3)} / ${fmt(v2.t, 3)}` },
          { label: <M>{String.raw`${sym}_{n1} \,/\, ${sym}_{n2}`}</M>, value: `${fmt(v1.n, 3)} / ${fmt(v2.n, 3)}` },
          { label: <M>{String.raw`|\vec ${sym}_1| \,/\, |\vec ${sym}_2|`}</M>, value: `${fmt(Math.hypot(v1.t, v1.n), 3)} / ${fmt(Math.hypot(v2.t, v2.n), 3)}` },
          { label: <span>Winkel zur Normalen <M>{String.raw`\alpha_1 / \alpha_2`}</M></span>, value: `${fmtDeg(alphaDeg, 0)} / ${fmtDeg(alpha2, 1)}` },
        ]}
      />
    </div>
  );
}
