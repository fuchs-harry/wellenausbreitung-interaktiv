"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useSize } from "@/components/viz/hooks";
import { Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { clamp } from "@/lib/math";
import { MicrostripSection } from "./MicrostripSection";
import { DISP_ER, DISP_LINES, DispLine, epsEffDisp, qFromEpsEff, synthesize } from "./physics";

const COLORS: Record<DispLine, string> = { A: "var(--c-1)", B: "var(--c-2)", C: "var(--c-3)" };
const KEYS: DispLine[] = ["A", "B", "C"];

/** statische Synthese (S. 169 + Abb. 9.3) derselben Leitungen – Kontrolle des Werts bei f → 0 */
const STATIC = Object.fromEntries(
  KEYS.map((k) => {
    const st = synthesize(DISP_LINES[k].z, DISP_ER);
    const l = st[st.length - 1];
    return [k, { wh: l.wh, eps: l.epsOut }];
  }),
) as Record<DispLine, { wh: number; eps: number }>;

export function DispersionViz() {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref, { width: 640, height: 300 });
  const [line, setLine] = useState<DispLine>("B");
  const [f, setF] = useState(12);
  const e = epsEffDisp(line, f);
  const e0 = epsEffDisp(line, 0);
  const q = qFromEpsEff(e, DISP_ER);

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Plot
        height={320}
        x={{ domain: [0, 18], label: "f in GHz", ticks: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18] }}
        y={{ domain: [5, 10.6], label: "εeff" }}
        series={KEYS.map((k) => ({
          fn: (x: number) => epsEffDisp(k, x),
          color: COLORS[k],
          width: k === line ? 2.8 : 1.6,
          label: `${k}: ${DISP_LINES[k].z} Ω`,
        }))}
        hlines={[
          { at: DISP_ER, label: "εr = 10,1" },
          { at: (DISP_ER + 1) / 2, label: "(εr + 1)/2 = 5,55" },
        ]}
        vlines={[{ at: f }]}
        markers={[
          ...KEYS.map((k) => ({ x: 0, y: STATIC[k].eps, color: COLORS[k], r: 3.5 })),
          { x: f, y: e, color: COLORS[line], label: fmt(e, 3) },
        ]}
        hoverFormatX={(v) => `${fmt(v, 3)} GHz`}
        onPointerData={(x) => setF(clamp(x, 0, 18))}
        legendPosition="top-left"
        ariaLabel="Effektive Permittivität über der Frequenz für drei Mikrostreifenleitungen auf h = 0,65 mm, εr = 10,1 (abgelesen von S. 175)"
      />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <Segmented
          label="Leitung im Querschnitt"
          value={line}
          onChange={setLine}
          options={KEYS.map((k) => ({ value: k, label: `${k} (${DISP_LINES[k].z} Ω)` }))}
        />
        <div className="min-w-[220px] flex-1">
          <Slider label="Frequenz f (oder im Diagramm ziehen)" value={f} onChange={setF} min={0} max={18} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
        </div>
      </div>
      <MicrostripSection width={width} height={200} wh={STATIC[line].wh} q={q} erLabel="εr = 10,1" />
      <Readout
        items={[
          { label: <M>{String.raw`\varepsilon_\mathrm{eff}(f)`}</M>, value: fmtFixed(e, 3), color: COLORS[line] },
          { label: <>Zunahme gegenüber f → 0</>, value: `+${fmtFixed(((e - e0) / e0) * 100, 1)} %` },
          { label: <M>{String.raw`q = \frac{\varepsilon_\mathrm{eff}-1}{\varepsilon_r-1}`}</M>, value: fmtFixed(q, 3) },
          { label: <M>{String.raw`\lambda/\lambda_0`}</M>, value: fmtFixed(1 / Math.sqrt(e), 3) },
        ]}
      />
    </div>
  );
}
