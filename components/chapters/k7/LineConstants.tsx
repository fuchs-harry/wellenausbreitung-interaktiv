"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { LogSlider } from "./LogSlider";
import { fmt } from "@/lib/format";
import { clamp } from "@/lib/math";
import { C0 } from "@/lib/constants";
import { CABLES } from "./cables";
import { capacitancePerLength, epsRFromC, inductancePerLength, vLossless, zLossless } from "./physics";

const X_MIN = 1.1;
/** Rundung, damit Server- und Client-Render identische Attributwerte liefern */
const round4 = (v: number) => Math.round(v * 1e4) / 1e4;
const X_MAX = 50;

/**
 * Fig. 7.2.4: Beläge und Leitungswellenwiderstand aus der Geometrie,
 * Gl. (7.10) L′, (7.11) C′, (7.12) Z_L, (7.8) v ≈ 1/√(L′C′); Datenblatt-Vergleich (S. 140/141).
 */
export function LineConstants() {
  const first = CABLES[0];
  const [x, setX] = useState(first.dd / first.di);
  const [er, setEr] = useState(() => round4(epsRFromC(first.cpF * 1e-12, first.dd / first.di)));
  const [cableId, setCableId] = useState<string | null>(first.id);
  const cable = CABLES.find((cb) => cb.id === cableId) ?? null;

  const lp = inductancePerLength(x); // Gl. (7.10)
  const cp = capacitancePerLength(x, er); // Gl. (7.11)
  const zl = zLossless(x, er); // Gl. (7.12)
  const v = vLossless(lp, cp); // Gl. (7.8)

  const pick = (id: string) => {
    const cb = CABLES.find((k) => k.id === id)!;
    const xr = cb.dd / cb.di;
    setCableId(id);
    setX(xr);
    setEr(round4(epsRFromC(cb.cpF * 1e-12, xr))); // Gl. (7.11) nach εr aufgelöst
  };

  // Querschnitt maßstäblich (Skizze)
  const R = 46;
  const rIn = Math.max(1, Math.round((R / x) * 100) / 100);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5">
        {CABLES.map((cb) => (
          <Button key={cb.id} active={cb.id === cableId} onClick={() => pick(cb.id)}>
            {cb.name}
          </Button>
        ))}
      </div>
      <Plot
        height={280}
        x={{ domain: [X_MIN, X_MAX], log: true, label: "rₐ / rᵢ", ticks: [1.5, 2, 3, 5, 10, 20, 50] }}
        y={{ domain: [0, 260], label: "Z_L in Ω" }}
        series={[
          { fn: (xx) => zLossless(xx, er), color: "var(--c-1)", label: `εr = ${fmt(er, 3)}` },
          { fn: (xx) => zLossless(xx, 1), color: "var(--fg-3)", dash: "5 4", label: "Luft (εr = 1)" },
        ]}
        hlines={[
          { at: 50, label: "50 Ω" },
          { at: 75, label: "75 Ω" },
        ]}
        markers={[{ x, y: zl, color: "var(--c-1)" }]}
        legendPosition="top-left"
        hoverFormatX={(xx) => fmt(xx, 3)}
        hoverFormatY={(yy) => `${fmt(yy, 3)} Ω`}
        onPointerData={(xx) => {
          setCableId(null);
          setX(clamp(xx, X_MIN, X_MAX));
        }}
        ariaLabel="Leitungswellenwiderstand Z_L als Funktion von r_a/r_i (logarithmische Achse) für das gewählte εr und für Luft; Punkt markiert die eingestellte Geometrie"
      />
      <Controls>
        <LogSlider
          label={<M>{String.raw`r_a/r_i`}</M>}
          value={x}
          onChange={(v) => {
            setCableId(null);
            setX(v);
          }}
          min={X_MIN}
          max={X_MAX}
          format={(v) => fmt(v, 3)}
        />
        <Slider
          label={<M>{String.raw`\varepsilon_r`}</M>}
          value={er}
          onChange={(v) => {
            setCableId(null);
            setEr(v);
          }}
          min={1}
          max={10}
          step={0.01}
        />
      </Controls>
      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[110px_1fr]">
        <svg width={110} height={110} viewBox="0 0 110 110" role="img" aria-label="Maßstäblicher Querschnitt mit dem eingestellten Radienverhältnis" className="mx-auto">
          <circle cx={55} cy={55} r={R + 6} style={{ fill: "var(--conductor)" }} />
          <circle cx={55} cy={55} r={R} style={{ fill: "var(--medium-2)" }} />
          <circle cx={55} cy={55} r={rIn} style={{ fill: "var(--conductor)", stroke: "var(--axis)", strokeWidth: 0.8 }} />
        </svg>
        <Readout
          items={[
            { label: <M>{String.raw`L'`}</M>, value: `${fmt(lp * 1e9, 3)} nH/m` },
            { label: <M>{String.raw`C'`}</M>, value: `${fmt(cp * 1e12, 3)} pF/m` },
            { label: <M>{String.raw`Z_L`}</M>, value: `${fmt(zl, 3)} Ω` },
            { label: <M>{String.raw`v \approx 1/\sqrt{L'C'}`}</M>, value: `${fmt(v / 1e8, 3)}·10⁸ m/s = ${fmt(v / C0, 3)} c₀` },
          ]}
        />
      </div>
      {cable ? (
        <div className="rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-sm text-fg-2">
          <div>
            <span className="font-medium text-fg">Datenblatt {cable.name}</span> (S. 140/141): Impedanz {cable.z}, Kapazität {cable.cpF} pF/m, Ø
            Innenleiter {fmt(cable.di, 3)} mm, Ø Dielektrikum {fmt(cable.dd, 4)} mm ({cable.dielectric}).
          </div>
          <div className="mt-1">
            Rechnung: <M>{String.raw`r_a/r_i`}</M> = {fmt(x, 3)}; aus der Datenblatt-Kapazität mit (7.11) zurückgerechnet{" "}
            <M>{String.raw`\varepsilon_r`}</M> = {fmt(er, 3)}; damit nach (7.12) <M>{String.raw`Z_L`}</M> ={" "}
            <span className="font-medium text-fg">{fmt(zl, 3)} Ω</span> – vergleiche mit {cable.z}.
          </div>
        </div>
      ) : (
        <div className="text-sm text-fg-3">Eigene Geometrie – wähle oben ein Kabel aus dem Datenblatt für den Vergleich.</div>
      )}
    </div>
  );
}
