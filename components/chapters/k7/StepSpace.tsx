"use client";

import { useMemo, useRef, useState } from "react";
import { Plot, Series } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, PlayButton, Segmented, Slider, Toggle } from "@/components/controls/Controls";
import { fmt } from "@/lib/format";
import { BounceDiagram } from "./BounceDiagram";
import { Circuit, LineCircuitControls, SLIDE_EXAMPLE, UG } from "./LineCircuitControls";
import { bounceWaves, lineState, Wave } from "./physics";

const T = 6; // dargestellter Zeitbereich 0 … 6τ
const SNAPSHOTS = [0.15, 0.2, 0.95, 1.05, 1.15]; // Abb. 7.7

type Key = "u" | "uv" | "ur" | "i";

/** Stückweise konstantes Profil über z (exakte Sprungstellen an den Wellenfronten). */
function profile(waves: Wave[], t: number, ZL: number, key: Key, scale: number): [number, number][] {
  const fronts = waves
    .map((w) => (w.dir === 1 ? t - w.t0 : 1 - (t - w.t0)))
    .filter((z) => z > 0 && z < 1)
    .sort((a, b) => a - b);
  const bps = [0, ...fronts, 1];
  const pts: [number, number][] = [];
  for (let i = 0; i < bps.length - 1; i++) {
    const a = bps[i];
    const b = bps[i + 1];
    if (b - a < 1e-9) continue;
    const v = lineState(waves, (a + b) / 2, t, ZL)[key] * scale;
    pts.push([a, v], [b, v]);
  }
  return pts;
}

/** Wertebereich: an jedem Ort treffen die Teilwellen in der Reihenfolge hin₀, rück₀, hin₁, … ein → Partialsummen. */
function range(waves: Wave[], ZL: number, current: boolean): [number, number] {
  let lo = 0;
  let hi = 0;
  let s = 0;
  let sv = 0;
  let sr = 0;
  for (const w of waves) {
    if (w.t0 > T) break;
    const d = current ? (w.dir * w.amp * 1000) / ZL : w.amp;
    s += d;
    if (w.dir === 1) sv += d;
    else sr += d;
    lo = Math.min(lo, s, sv, sr);
    hi = Math.max(hi, s, sv, sr);
  }
  const pad = 0.12 * Math.max(1e-6, hi - lo);
  return [lo - (lo < 0 ? pad : 0), hi + pad];
}

/** Fig. 7.4: Ausbreitung eines Spannungssprunges entlang der Leitung (Abb. 7.7) + Reflexionsdiagramm. */
export function StepSpace() {
  const ref = useRef<HTMLDivElement>(null);
  const [circuit, setCircuit] = useState<Circuit>(SLIDE_EXAMPLE);
  const [playing, setPlaying] = useState(true);
  const [qty, setQty] = useState<"u" | "i">("u");
  const [parts, setParts] = useState(true);
  const { t: clock, setT } = useAnimationTime({ playing, speed: 0.3, ref });
  const t = clock % T;
  const { RG, ZL, RA } = circuit;

  const waves = useMemo(() => bounceWaves(UG, RG, ZL, RA, T + 2), [RG, ZL, RA]);
  const isI = qty === "i";
  const scale = isI ? 1000 : 1;
  const yDom = range(waves, ZL, isI);
  const unit = isI ? "mA" : "V";

  const series: Series[] = [
    { points: profile(waves, t, ZL, isI ? "i" : "u", scale), color: "var(--c-1)", width: 2.5, label: isI ? "I(z)" : "U(z)" },
  ];
  if (parts) {
    // Strom der Teilwellen nach (7.22): I_v = U_v/Z_L, I_r = −U_r/Z_L
    const sc = isI ? 1000 / ZL : 1;
    series.push(
      { points: profile(waves, t, ZL, "uv", sc), color: "var(--c-2)", width: 1.6, label: isI ? "I_v (hinlaufend)" : "U_v (hinlaufend)", dash: "6 4" },
      { points: profile(waves, t, ZL, "ur", isI ? -sc : sc), color: "var(--c-3)", width: 1.6, label: isI ? "I_r (rücklaufend)" : "U_r (rücklaufend)", dash: "2 3" },
    );
  }

  const fmtAmp = (w: Wave) => {
    const v = isI ? (w.dir * w.amp * 1000) / ZL : w.amp;
    return `${v >= 0 ? "+" : ""}${fmt(v, 3)} ${unit}`;
  };

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Plot
          height={300}
          x={{ domain: [0, 1], label: "z / l", ticks: [0, 0.25, 0.5, 0.75, 1], tickFormat: (v) => (v === 0 ? "0" : v === 1 ? "l" : `${fmt(v, 2)} l`) }}
          y={{ domain: yDom, label: isI ? "I(z) in mA" : "U(z) in V" }}
          series={series}
          legendPosition="below"
          hoverFormatX={(z) => `${fmt(z, 3)} l`}
          hoverFormatY={(v) => `${fmt(v, 3)} ${unit}`}
          ariaLabel="Momentaufnahme der Spannung bzw. des Stroms entlang der Leitung zur eingestellten Zeit, mit hin- und rücklaufenden Anteilen"
        >
          {({ w }) => (
            <text x={w - 6} y={16} textAnchor="end" fontSize={13} style={{ fill: "var(--fg)" }}>
              t = {fmt(t, 3)} τ
            </text>
          )}
        </Plot>
        <BounceDiagram waves={waves} t={t} T={T} label={fmtAmp} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={() => setT(0)} />
        <Segmented
          value={qty}
          onChange={setQty}
          options={[
            { value: "u", label: "Spannung U" },
            { value: "i", label: "Strom I" },
          ]}
        />
        <Toggle checked={parts} onChange={setParts} label="hin-/rücklaufende Anteile" />
      </div>
      <Slider
        label="Zeit t (in τ)"
        value={t}
        onChange={(v) => {
          setPlaying(false);
          setT(v);
        }}
        min={0}
        max={T}
        step={0.01}
        format={(v) => `${fmt(v, 3)} τ`}
      />
      <div className="flex flex-wrap items-center gap-1.5 text-sm text-fg-2">
        <span className="mr-1">Momentaufnahmen aus Abb. 7.7:</span>
        {SNAPSHOTS.map((s) => (
          <Button
            key={s}
            active={!playing && Math.abs(t - s) < 1e-6}
            onClick={() => {
              setPlaying(false);
              setT(s);
            }}
          >
            {fmt(s, 3)} τ
          </Button>
        ))}
      </div>
      <LineCircuitControls circuit={circuit} onChange={setCircuit} />
    </div>
  );
}
