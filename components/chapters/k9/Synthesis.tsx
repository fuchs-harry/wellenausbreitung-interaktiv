"use client";

import { useState } from "react";
import { Button, Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { Nomogram } from "./Nomogram";
import { lambda0, lambdaLine, synthesize } from "./physics";

/** stage value meaning "show all passes" */
const ALL = 1000;

type PresetKey = "ue14" | "s170" | "exam" | "s173" | "custom";
const PRESETS: Record<Exclude<PresetKey, "custom">, { zl: number; er: number; h: number; f: number; label: string; ref: string }> = {
  ue14: {
    zl: 50, er: 4.325, h: 1.6e-3, f: 1.68e9, label: "Übung 14",
    ref: "Übung 14 (graphisch): w/h ≈ 1,4 → 2, w = 3,2 mm, εeff,3 = 3,33, λ = 98 mm. Programm TRL (S. 172): w = 3,055 mm, Keff = 3,287.",
  },
  s170: {
    zl: 50, er: 4.2, h: 0.8e-3, f: 1.68e9, label: "S. 170",
    ref: "Handschriftlich S. 170: ZL,0 = 102,46 Ω → w/h = 1,5, q = 0,66 → εeff = 3,112 → ZL,0 = 88,2 Ω → w/h = 2, q = 0,69, w = 1,6 mm.",
  },
  exam: { zl: 50, er: 9, h: 0.8e-3, f: 9e9, label: "Prüfung", ref: "Prüfungsaufgabe (Fragenkatalog): 50 Ω bei 9 GHz auf Al₂O₃ (εr = 9), h = 0,8 mm." },
  s173: { zl: 50, er: 4.7, h: 0.8e-3, f: 4e9, label: "S. 173", ref: "Programm LineCalc (S. 173): w = 1,417 mm, K_Eff = 3,508 (bei 4 GHz, mit Leiterdicke t = 35 µm)." },
};

const STEP_TEXT = [
  <>
    1. Setze <M>{String.raw`\varepsilon_\mathrm{eff} = \varepsilon_r`}</M>.
  </>,
  <>
    2. <M>{String.raw`Z_{L,0} = Z_L\sqrt{\varepsilon_\mathrm{eff}}`}</M>.
  </>,
  <>3. Bestimme w/h aus Abbildung 9.3.</>,
  <>4. Bestimme q aus Abbildung 9.3.</>,
  <>
    5. Berechne <M>{String.raw`\varepsilon_\mathrm{eff} = 1 + q(\varepsilon_r - 1)`}</M>. 6. Gehe zu 2.
  </>,
];

export function Synthesis() {
  const [preset, setPreset] = useState<PresetKey>("ue14");
  const [zl, setZl] = useState(PRESETS.ue14.zl);
  const [er, setEr] = useState(PRESETS.ue14.er);
  const [h, setH] = useState(PRESETS.ue14.h);
  const [f, setF] = useState(PRESETS.ue14.f);
  const [stageRaw, setStage] = useState(ALL);

  const steps = synthesize(zl, er);
  const maxStage = 4 * steps.length;
  const stage = Math.min(stageRaw, maxStage);
  const last = steps[steps.length - 1];
  const finished = stage >= maxStage;
  const curStep = stage === 0 ? 0 : ((stage - 1) % 4) + 1;
  const pass = stage === 0 ? 1 : Math.floor((stage - 1) / 4) + 1;
  const cs = steps[pass - 1];
  const curValue = [
    `→ εeff = ${fmtFixed(er, 3)}`,
    `→ ZL,0 = ${fmtFixed(cs.z0, 1)} Ω`,
    `→ w/h = ${fmtFixed(cs.wh, 3)}`,
    `→ q = ${fmtFixed(cs.q, 3)}`,
    `→ εeff = ${fmtFixed(cs.epsOut, 3)}`,
  ][curStep];

  const applyPreset = (k: PresetKey) => {
    setPreset(k);
    setStage(ALL);
    if (k === "custom") return;
    const p = PRESETS[k];
    setZl(p.zl);
    setEr(p.er);
    setH(p.h);
    setF(p.f);
  };
  const edit = (set: (v: number) => void) => (v: number) => {
    set(v);
    setStage(ALL);
    setPreset("custom");
  };

  // revealed table cells
  const cell = (k: number, sub: number, v: string) => (stage >= 4 * k + sub ? v : "…");

  return (
    <div className="flex flex-col gap-3">
      <Segmented
        value={preset}
        onChange={applyPreset}
        options={[
          { value: "ue14", label: "Übung 14" },
          { value: "s170", label: "S. 170" },
          { value: "exam", label: "Prüfung" },
          { value: "s173", label: "S. 173" },
          { value: "custom", label: "eigene" },
        ]}
      />
      <Nomogram steps={steps} stage={stage} />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setStage(Math.min(maxStage, stage + 1))} active={!finished}>
          Nächster Schritt ▸
        </Button>
        <Button onClick={() => setStage(maxStage)}>Alle Schritte</Button>
        <Button onClick={() => setStage(0)}>Neu starten</Button>
        <span className="text-sm text-fg-2">
          {finished ? `Konvergiert nach ${steps.length} Durchläufen.` : `Durchlauf ${pass}:`}{" "}
          {!finished && (
            <>
              {STEP_TEXT[curStep]} <span className="font-mono text-fg">{curValue}</span>
            </>
          )}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm tabular-nums">
          <thead className="text-left text-fg-3">
            <tr>
              <th className="py-1 pr-3 font-medium">Durchlauf</th>
              <th className="py-1 pr-3 font-medium">
                <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>
              </th>
              <th className="py-1 pr-3 font-medium">
                <M>{String.raw`Z_{L,0}`}</M> in Ω
              </th>
              <th className="py-1 pr-3 font-medium">w/h</th>
              <th className="py-1 pr-3 font-medium">q</th>
              <th className="py-1 font-medium">
                neues <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-fg">
            {steps.map((s, k) =>
              stage >= 4 * k ? (
                <tr key={k} className="border-t border-border">
                  <td className="py-1 pr-3">{k + 1}</td>
                  <td className="py-1 pr-3">{fmtFixed(s.epsIn, 3)}</td>
                  <td className="py-1 pr-3">{cell(k, 1, fmtFixed(s.z0, 1))}</td>
                  <td className="py-1 pr-3">{cell(k, 2, fmtFixed(s.wh, 3))}</td>
                  <td className="py-1 pr-3">{cell(k, 3, fmtFixed(s.q, 3))}</td>
                  <td className="py-1">{cell(k, 4, fmtFixed(s.epsOut, 3))}</td>
                </tr>
              ) : null,
            )}
          </tbody>
        </table>
      </div>
      <Controls>
        <Slider label={<>Ziel <M>{String.raw`Z_L`}</M></>} value={zl} onChange={edit(setZl)} min={20} max={130} step={1} unit="Ω" />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={edit(setEr)} min={1.5} max={12} step={0.025} format={(v) => fmt(v, 4)} />
        <Slider label="Substratdicke h" value={h} onChange={edit(setH)} min={0.1e-3} max={3.2e-3} step={0.05e-3} format={(v) => fmtSI(v, "m")} />
        <Slider label="Frequenz f" value={f} onChange={edit(setF)} min={0.1e9} max={40e9} log format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      {finished && (
        <Readout
          items={[
            { label: "w/h", value: fmtFixed(last.wh, 3) },
            { label: "w = (w/h)·h", value: fmtSI(last.wh * h, "m") },
            { label: <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>, value: fmtFixed(last.epsOut, 3) },
            { label: <M>{String.raw`\lambda = \lambda_0/\sqrt{\varepsilon_\mathrm{eff}}`}</M>, value: fmtSI(lambdaLine(lambda0(f), last.epsOut), "m") },
          ]}
        />
      )}
      {steps.some((s) => s.clipped) && (
        <p className="text-sm text-fg-2">
          Achtung: <M>{String.raw`Z_{L,0}`}</M> liegt außerhalb von Abb. 9.3 (0,1 ≤ w/h ≤ 10) – das Ergebnis ist am Rand abgeschnitten.
        </p>
      )}
      {preset !== "custom" && <p className="text-sm text-fg-3">Zum Vergleich – {PRESETS[preset].ref}</p>}
    </div>
  );
}
