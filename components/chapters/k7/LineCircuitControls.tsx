"use client";

import { Button, Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { LogSlider } from "./LogSlider";
import { fmt, fmtSI } from "@/lib/format";
import { clamp } from "@/lib/math";
import { finalVoltage, initialVoltage, reflA, reflG } from "./physics";

/** Generatorspannung wie im Folienbeispiel (S. 157/158, handschriftlich): U_G = 10 V */
export const UG = 10;

export type Circuit = { RG: number; ZL: number; RA: number };

export const SLIDE_EXAMPLE: Circuit = { RG: 300, ZL: 50, RA: 300 };

const PRESETS: { label: string; c: Circuit }[] = [
  { label: "Folienbeispiel", c: SLIDE_EXAMPLE },
  { label: "R_A = Z_L", c: { RG: 300, ZL: 50, RA: 50 } },
  { label: "R_G = Z_L", c: { RG: 50, ZL: 50, RA: 300 } },
  { label: "R_A < Z_L", c: { RG: 300, ZL: 50, RA: 10 } },
  { label: "Leerlauf R_A → ∞", c: { RG: 300, ZL: 50, RA: Infinity } },
  { label: "Kurzschluss R_A = 0", c: { RG: 300, ZL: 50, RA: 0 } },
];

export const fmtOhm = (r: number) => (r === 0 ? "0 Ω" : !isFinite(r) ? "∞" : fmtSI(r, "Ω"));

const same = (a: Circuit, b: Circuit) => a.RG === b.RG && a.ZL === b.ZL && a.RA === b.RA;

/** Gemeinsame Bedienelemente für Abb. 7.5: R_G, Z_L, R_A und die Größen (7.19), (7.25), (7.26), (7.28). */
export function LineCircuitControls({ circuit, onChange }: { circuit: Circuit; onChange: (c: Circuit) => void }) {
  const { RG, ZL, RA } = circuit;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <Button key={p.label} active={same(p.c, circuit)} onClick={() => onChange(p.c)}>
            {p.label}
          </Button>
        ))}
      </div>
      <Controls cols={3}>
        <LogSlider label={<M>{String.raw`R_G`}</M>} value={RG} onChange={(v) => onChange({ ...circuit, RG: Math.round(v) })} min={1} max={10000} format={fmtOhm} />
        <Slider label={<M>{String.raw`Z_L`}</M>} value={ZL} onChange={(v) => onChange({ ...circuit, ZL: v })} min={10} max={200} step={1} format={fmtOhm} />
        <LogSlider
          label={<M>{String.raw`R_A`}</M>}
          value={clamp(RA, 1, 10000)}
          onChange={(v) => onChange({ ...circuit, RA: Math.round(v) })}
          min={1}
          max={10000}
          format={() => fmtOhm(RA)}
        />
      </Controls>
      <Readout
        items={[
          { label: <><M>{String.raw`U(0,0)`}</M> (7.19)</>, value: `${fmt(initialVoltage(UG, RG, ZL), 3)} V` },
          { label: <M>{String.raw`\rho_A`}</M>, value: fmt(reflA(RA, ZL), 3) },
          { label: <><M>{String.raw`U(\infty)`}</M> (7.28)</>, value: `${fmt(finalVoltage(UG, RG, RA), 3)} V` },
          { label: <M>{String.raw`\rho_G`}</M>, value: fmt(reflG(RG, ZL), 3) },
        ]}
      />
    </div>
  );
}
