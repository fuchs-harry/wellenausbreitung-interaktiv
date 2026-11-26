"use client";

import { useMemo } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { startFreq, velocitiesAt, velocityCurves } from "./physics";
import { F_MAX, F_MIN, halo, modeColor, r2, teName, useK8 } from "./state";

/** Abb. 4: v_p = ω/k_z und v_g = dω/dk_z über der Frequenz (S. 163 unten), in Einheiten von c0 */
export function Velocities() {
  const st = useK8();
  const { g } = st;
  const fMax = F_MAX * 1e9;

  const curves = useMemo(() => {
    const out: { m: number; vp: [number, number][]; vg: [number, number][] }[] = [];
    for (let m = 1; m <= 8 && startFreq("TE", m, g) < fMax; m++) {
      const c = velocityCurves(m, g, fMax);
      const toGHz = (p: [number, number][]) => p.map(([f, v]) => [f / 1e9, v] as [number, number]);
      out.push({ m, vp: toGHz(c.vp), vg: toGHz(c.vg) });
    }
    return out;
  }, [g, fMax]);

  const vHi = 1 / Math.sqrt(g.er2); // 1/√(ε2µ0) in Einheiten von c0
  const vLo = 1 / Math.sqrt(g.er1); // 1/√(ε1µ0)
  let vMin = vLo;
  for (const c of curves) for (const [, v] of c.vg) if (isFinite(v)) vMin = Math.min(vMin, v);
  const span = vHi - vMin;
  const yDom: [number, number] = [vMin - 0.08 * span, vHi + 0.1 * span];

  const series: Series[] = curves.flatMap((c) => [
    { points: c.vp, color: modeColor(c.m), width: 2.2 },
    { points: c.vg, color: modeColor(c.m), width: 2, dash: "6 4" },
  ]);

  const now = curves
    .map((c) => ({ m: c.m, v: velocitiesAt(c.m, st.f, g) }))
    .filter((x): x is { m: number; v: { vp: number; vg: number } } => x.v !== null);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={320}
        x={{ domain: [0, F_MAX], label: "f = ω/2π in GHz" }}
        y={{ domain: yDom, label: "v / c₀" }}
        series={series}
        legend={false}
        hover={false}
        hlines={[
          { at: vHi, color: "var(--fg-3)", dash: "0" },
          { at: vLo, color: "var(--fg-3)", dash: "0" },
        ]}
        vlines={[{ at: st.fGHz, color: "var(--accent)", dash: "0" }]}
        markers={now.flatMap(({ m, v }) => [
          { x: st.fGHz, y: v.vp, color: modeColor(m), r: 4.5 },
          { x: st.fGHz, y: v.vg, color: modeColor(m), r: 3.5 },
        ])}
        onPointerData={(x, _y, type) => {
          if (type !== "up") st.setFGHz(x);
        }}
        ariaLabel="Phasengeschwindigkeit und Gruppengeschwindigkeit der TE-Moden über der Frequenz zwischen 1/√(ε2µ0) und 1/√(ε1µ0)"
      >
        {(s) => (
          <g fontSize={12}>
            <text x={6} y={r2(s.sy(vHi) + 15)} style={{ fill: "var(--fg-2)", ...halo }}>
              1/√(ε₂µ₀)
            </text>
            <text x={6} y={r2(s.sy(vLo) - 6)} style={{ fill: "var(--fg-2)", ...halo }}>
              1/√(ε₁µ₀)
            </text>
            {curves.map((c) => {
              const p = c.vp[0];
              if (!p) return null;
              return (
                <text key={c.m} x={r2(s.sx(p[0]) + 4)} y={r2(s.sy(p[1]) - 6)} style={{ fill: modeColor(c.m), ...halo }}>
                  {`ω_c,${c.m}`}
                </text>
              );
            })}
          </g>
        )}
      </Plot>
      <Legend
        items={[
          { label: "v_p = ω/k_z", color: "var(--fg-2)" },
          { label: "v_g = dω/dk_z", color: "var(--fg-2)", dash: true },
          ...curves.slice(0, 4).map((c) => ({ label: teName(c.m), color: modeColor(c.m) })),
        ]}
      />
      <Controls>
        <Slider label="Frequenz f" value={st.fGHz} onChange={st.setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
      </Controls>
      {now.length > 0 && (
      <Readout
        items={now.slice(0, 3).flatMap(({ m, v }) => [
          { label: <M>{String.raw`v_p/c_0\ (\mathrm{TE}_{${m}0})`}</M>, value: fmt(v.vp, 3), color: modeColor(m) },
          { label: <M>{String.raw`v_g/c_0\ (\mathrm{TE}_{${m}0})`}</M>, value: fmt(v.vg, 3), color: modeColor(m) },
        ])}
      />
      )}
      {now.length === 0 && <p className="text-sm text-fg-3">Unterhalb von ω_c,1 wird keine TE-Welle geführt.</p>}
    </div>
  );
}
