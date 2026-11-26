"use client";

import { useMemo } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { Controls, Legend, Readout, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { dispersionCurve, guidedModes, k1, k2, omegaC, startFreq, vParam } from "./physics";
import { F_MAX, F_MIN, halo, modeColor, r2, teName, useK8 } from "./state";

const TAU = 2 * Math.PI;

/** Abb. 3: Dispersionsdiagramm k_z(ω) zwischen ω√(ε2µ0) und ω√(ε1µ0) (S. 163 Mitte) */
export function Dispersion() {
  const st = useK8();
  const { g, showTM } = st;
  const fMax = F_MAX * 1e9;

  const curves = useMemo(() => {
    const build = (kind: "TE" | "TM") => {
      const out: { m: number; pts: [number, number][] }[] = [];
      for (let m = 1; m <= 12 && startFreq(kind, m, g) < fMax; m++) {
        out.push({ m, pts: dispersionCurve(kind, m, g, fMax).map(([f, kz]) => [f / 1e9, kz] as [number, number]) });
      }
      return out;
    };
    return { te: build("TE"), tm: showTM ? build("TM") : [] };
  }, [g, showTM, fMax]);

  const yMax = k1(TAU * fMax, g) * 1.03;
  const series: Series[] = [
    { fn: (f) => k1(TAU * f * 1e9, g), color: "var(--fg-2)", width: 1.5 },
    { fn: (f) => k2(TAU * f * 1e9, g), color: "var(--fg-3)", width: 1.5, dash: "6 4" },
    ...curves.te.map((c) => ({ points: c.pts, color: modeColor(c.m), width: c.m === 1 ? 2.6 : 2.2 })),
    ...curves.tm.map((c) => ({ points: c.pts, color: modeColor(c.m), dash: "7 4", width: 1.8 })),
  ];

  const modes = guidedModes("TE", st.w, g);
  const tmModes = showTM ? guidedModes("TM", st.w, g) : [];
  const cutoffs = curves.te.map((c) => ({ m: c.m, f: omegaC(c.m, g) / TAU / 1e9 })); // Gl. (8.9)

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={340}
        x={{ domain: [0, F_MAX], label: "f = ω/2π in GHz" }}
        y={{ domain: [0, yMax], label: "k_z in rad/m" }}
        series={series}
        legend={false}
        hover={false}
        vlines={[{ at: st.fGHz, color: "var(--accent)", dash: "0" }]}
        markers={[
          ...modes.slice(0, 8).map((md, i) => ({ x: st.fGHz, y: md.kz, color: modeColor(i + 1), r: 4.5 })),
          ...tmModes.slice(0, 8).map((md) => ({ x: st.fGHz, y: md.kz, color: "var(--fg-2)", r: 3 })),
        ]}
        onPointerData={(x, _y, type) => {
          if (type !== "up") st.setFGHz(x);
        }}
        ariaLabel="Dispersionsdiagramm: k_z über der Frequenz für die TE-Moden, begrenzt durch die Geraden ω√(ε1µ0) und ω√(ε2µ0), mit den Grenzfrequenzen"
      >
        {(s) => {
          // Beschriftung der Geraden so, dass der Text die Gerade nicht kreuzt
          const narrow = s.w < 420;
          const fu = s.ix(Math.max(s.w * 0.5, narrow ? 120 : 190));
          const fd = s.ix(Math.min(s.w * 0.55, s.w - (narrow ? 80 : 180)));
          return (
            <g>
              {cutoffs.map((c) => {
                const x = r2(s.sx(c.f));
                const y = r2(s.sy(k2(TAU * c.f * 1e9, g)));
                return (
                  <g key={c.m}>
                    <line x1={x} x2={x} y1={r2(s.h)} y2={y} style={{ stroke: modeColor(c.m), strokeDasharray: "2 3" }} />
                    <circle cx={x} cy={y} r={3.5} style={{ fill: modeColor(c.m) }} />
                    <text x={r2(x + 4)} y={r2(s.h - 6)} fontSize={11} style={{ fill: "var(--fg-2)", ...halo }}>
                      {`ω_c,${c.m}`}
                    </text>
                  </g>
                );
              })}
              {curves.te.slice(0, 8).map((c) => {
                const p = c.pts[Math.floor(c.pts.length * 0.45)];
                if (!p) return null;
                return (
                  <text key={c.m} x={r2(s.sx(p[0]) + 7)} y={r2(s.sy(p[1]) + 14)} fontSize={12} style={{ fill: modeColor(c.m), ...halo }}>
                    {`m = ${c.m}`}
                  </text>
                );
              })}
              <text x={r2(s.sx(fu))} y={r2(s.sy(k1(TAU * fu * 1e9, g)) - 8)} textAnchor="end" fontSize={12} style={{ fill: "var(--fg-2)", ...halo }}>
                {narrow ? "ω√(ε₁µ₀)" : "ω√(ε₁µ₀) · optisch dichter"}
              </text>
              <text x={r2(s.sx(fd))} y={r2(s.sy(k2(TAU * fd * 1e9, g)) + 18)} fontSize={12} style={{ fill: "var(--fg-3)", ...halo }}>
                {narrow ? "ω√(ε₂µ₀)" : "ω√(ε₂µ₀) · optisch dünner"}
              </text>
            </g>
          );
        }}
      </Plot>
      <Legend
        items={[
          { label: "TE-Moden m = 1, 2, … (Lösung von (8.6))", color: "var(--c-1)" },
          ...(showTM ? [{ label: "TM-Moden (Übung 9)", color: "var(--c-1)", dash: true }] : []),
          { label: "Grenzfrequenz ω_c,m (8.9)", color: "var(--fg-2)", dash: true },
          { label: "gewählte Frequenz (Klick/Ziehen)", color: "var(--accent)" },
        ]}
      />
      <Controls cols={3}>
        <Slider label="Frequenz f" value={st.fGHz} onChange={st.setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
        <Slider label="Dicke d" value={st.dmm} onChange={st.setDmm} min={2} max={20} step={0.1} format={(v) => `${fmt(v, 3)} mm`} />
        <div className="flex items-end pb-1">
          <Toggle checked={showTM} onChange={st.setShowTM} label="TM-Wellen (Übung 9)" />
        </div>
      </Controls>
      <Readout
        items={[
          { label: <M>V</M>, value: `${fmt(vParam(st.w, g), 3)} rad` },
          ...cutoffs.slice(0, 3).map((c) => ({
            label: <M>{String.raw`\omega_{c,${c.m}}/2\pi`}</M>,
            value: `${fmt(c.f, 4)} GHz`,
            color: modeColor(c.m),
          })),
          ...modes.slice(0, 4).map((md, i) => ({
            label: `k_z (${teName(i + 1)})`,
            value: `${fmt(md.kz, 4)} rad/m`,
            color: modeColor(i + 1),
          })),
        ]}
      />
    </div>
  );
}
