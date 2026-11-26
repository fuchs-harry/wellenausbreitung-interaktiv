"use client";

import { useState } from "react";
import { Marker, Plot } from "@/components/viz/Plot";
import { Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { cMedium, kFree, kz, lambdaFree, listModes, vGrel, vPrel, XBAND } from "./physics";
import { modeName } from "./draw";

const r2 = (v: number) => Math.round(v * 100) / 100;

const PRESETS = {
  xband: { a: XBAND.a, b: XBAND.b, er: 1, fMax: 30e9, kMax: 500, f0: 10e9 },
  exam: { a: 0.04, b: 0.03, er: 3, fMax: 8e9, kMax: 300, f0: 2.5e9 },
} as const;
type PresetKey = keyof typeof PRESETS;

export function Dispersion() {
  const [preset, setPreset] = useState<PresetKey>("xband");
  const [view, setView] = useState<"kz" | "v">("kz");
  const [f, setF] = useState<number>(PRESETS.xband.f0);
  const [sel, setSel] = useState(0);
  const P = PRESETS[preset];

  const modes = listModes(P.a, P.b, P.er, 4, 4)
    .slice(0, 6)
    .map((md, i) => ({
      ...md,
      color: `var(--c-${i + 1})`,
      label: md.tm ? `${modeName("TE", md.m, md.n)} = ${modeName("TM", md.m, md.n)}` : modeName("TE", md.m, md.n),
    }));
  const S = modes[Math.min(sel, modes.length - 1)];
  const g = f / 1e9;
  const kzS = kz(f, S.m, S.n, P.a, P.b, P.er);
  const ratioS = S.fG / f; // λ/λ_G = f_G/f, Gl. (6.7), (6.9)
  const c = cMedium(P.er);
  const nProp = modes.filter((md) => md.fG < f).length;

  const kzMarkers: Marker[] = modes
    .filter((md) => md.fG < f)
    .map((md) => ({ x: g, y: kz(f, md.m, md.n, P.a, P.b, P.er), color: md.color, r: md === S ? 5.5 : 4 }));
  const vMarkers: Marker[] = modes
    .filter((md) => md.fG < f)
    .flatMap((md) => {
      const x = md.fG / f;
      return [
        { x, y: vPrel(x), color: md.color, r: md === S ? 5.5 : 4 },
        { x, y: vGrel(x), color: md.color, r: md === S ? 5.5 : 4 },
      ];
    });

  const setPresetKey = (k: PresetKey) => {
    setPreset(k);
    setF(PRESETS[k].f0);
    setSel(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label="Hohlleiter"
          value={preset}
          onChange={setPresetKey}
          options={[
            { value: "xband", label: "X-Band (S. 127)" },
            { value: "exam", label: "Prüfung: a = 4 cm, b = 3 cm, εr = 3" },
          ]}
        />
        <Segmented
          label="Darstellung"
          value={view}
          onChange={setView}
          options={[
            { value: "kz", label: "kz(f)" },
            { value: "v", label: "v/c über λ/λG" },
          ]}
        />
      </div>

      {view === "kz" ? (
        <Plot
          height={330}
          x={{ domain: [0, P.fMax / 1e9], label: "f in GHz" }}
          y={{ domain: [0, P.kMax], label: "kz in rad/m" }}
          legend={false}
          series={[
            { fn: (x) => kFree(x * 1e9, P.er), color: "var(--fg-2)", width: 1.5, label: "HEW" },
            ...modes.map((md) => ({ fn: (x: number) => kz(x * 1e9, md.m, md.n, P.a, P.b, P.er), color: md.color, label: md.label, samples: 500 })),
          ]}
          markers={kzMarkers}
          vlines={[{ at: g, color: "var(--fg-3)" }]}
          hoverFormatX={(x) => `${fmt(x, 3)} GHz`}
          hoverFormatY={(y) => `${fmt(y, 3)} rad/m`}
          ariaLabel="Dispersionsdiagramm k_z über f für die niedrigsten Moden und die homogene ebene Welle"
          under={({ sx, sy }) => {
            if (!isFinite(kzS)) return null;
            const slopeT = ((2 * Math.PI) / (c * vGrel(ratioS))) * 1e9; // dk_z/df = 2π/v_G  (S. 117: v_G = dω/dk_z)
            const d = 0.2 * (P.fMax / 1e9);
            return (
              <g style={{ stroke: S.color, strokeWidth: 1.6 }}>
                <line x1={sx(0)} y1={sy(0)} x2={r2(sx(g * 1.25))} y2={r2(sy(kzS * 1.25))} style={{ strokeDasharray: "6 4" }} />
                <line x1={r2(sx(g - d))} y1={r2(sy(kzS - slopeT * d))} x2={r2(sx(g + d))} y2={r2(sy(kzS + slopeT * d))} style={{ strokeDasharray: "2 3" }} />
              </g>
            );
          }}
        >
          {({ sx, sy }) => (
            <text x={r2(sx(P.fMax / 1e9 * 0.62))} y={r2(sy(Math.min(P.kMax * 0.93, kFree(P.fMax * 0.62, P.er))) - 6)} fontSize={12} textAnchor="end" style={{ fill: "var(--fg-2)" }}>
              HEW: k = ω√(εµ)
            </text>
          )}
        </Plot>
      ) : (
        <Plot
          height={330}
          x={{ domain: [0, 1.25], label: "λ / λG" }}
          y={{ domain: [0, 4], label: "v / c" }}
          legend={false}
          series={[
            { fn: vPrel, color: "var(--fg-2)", label: "vP/c = λH/λ", samples: 600 },
            { fn: vGrel, color: "var(--fg-2)", label: "vG/c", dash: "6 4", samples: 600 },
          ]}
          markers={vMarkers}
          hlines={[{ at: 1, color: "var(--fg-3)" }]}
          vlines={[{ at: 1, color: "var(--fg-3)", label: "λ = λG" }]}
          ariaLabel="Phasen- und Gruppengeschwindigkeit normiert auf c über λ/λ_G"
          under={({ sx, sy }) => (
            <rect x={sx(1)} y={sy(4)} width={r2(sx(1.25) - sx(1))} height={r2(sy(0) - sy(4))} style={{ fill: "var(--fg-3)", fillOpacity: 0.12 }} />
          )}
        >
          {({ sx, sy }) => (
            <g fontSize={12} style={{ fill: "var(--fg-2)" }}>
              <text x={r2(sx(0.62))} y={r2(sy(1.45))}>vP/c = λH/λ</text>
              <text x={r2(sx(0.5))} y={r2(sy(0.72))}>vG/c</text>
              <text x={r2(sx(1.02))} y={r2(sy(2.2))} fontSize={11}>keine</text>
              <text x={r2(sx(1.02))} y={r2(sy(2.2) + 14)} fontSize={11}>Ausbreitung</text>
              <text x={r2(sx(0.02))} y={r2(sy(3.75))} fontSize={11}>← große Frequenzen</text>
              <text x={r2(sx(0.98))} y={r2(sy(3.75))} fontSize={11} textAnchor="end">kleine Frequenzen →</text>
            </g>
          )}
        </Plot>
      )}

      <Segmented
        label="Mode (Farbe = Kurve/Punkt)"
        value={Math.min(sel, modes.length - 1)}
        onChange={setSel}
        options={modes.map((md, i) => ({
          value: i,
          label: (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: md.color }} />
              {md.label}
            </span>
          ),
        }))}
      />
      <Controls cols={1}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={P.fMax * 0.02} max={P.fMax} step={P.fMax / 1000} format={(x) => fmtSI(x, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`f_\mathrm{G}`}</M>, value: fmtSI(S.fG, "Hz"), color: S.color },
          { label: <M>{String.raw`\lambda/\lambda_\mathrm{G}`}</M>, value: fmt(lambdaFree(f, P.er) / (c / S.fG), 3) },
          { label: <M>{String.raw`\lambda_\mathrm{H} = 2\pi/k_z`}</M>, value: isFinite(kzS) ? fmtSI((2 * Math.PI) / kzS, "m") : "keine Ausbreitung" },
          { label: <M>{String.raw`v_\mathrm{P}/c \,;\; v_\mathrm{G}/c`}</M>, value: isFinite(kzS) ? `${fmt(vPrel(ratioS), 3)} ; ${fmt(vGrel(ratioS), 3)}` : "–" },
          { label: "ausbreitungsfähig", value: `${nProp} von ${modes.length} Kurven` },
        ]}
      />
    </div>
  );
}
