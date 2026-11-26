"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { ETA0 } from "@/lib/constants";
import { XBAND, zLineTE10, zTE, zTM } from "./physics";

/** Z_TE, Z_TM over f/f_G (λ/λ_G = f_G/f), S. 124, air filling (η = η0). */
export function WaveImpedance() {
  const [q, setQ] = useState(1.5); // f/f_G
  const r = 1 / q; // λ/λ_G
  const zte = zTE(ETA0, r);
  const ztm = zTM(ETA0, r);

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        x={{ domain: [1, 4], label: "f / fG  (= λG / λ)" }}
        y={{ domain: [0, 1200], label: "Z in Ω" }}
        series={[
          { fn: (x) => zTE(ETA0, 1 / x), color: "var(--c-1)", label: "ZTE", samples: 600 },
          { fn: (x) => zTM(ETA0, 1 / x), color: "var(--c-2)", label: "ZTM", samples: 600 },
        ]}
        hlines={[{ at: ETA0, color: "var(--fg-3)" }]}
        vlines={[{ at: q, color: "var(--fg-3)" }]}
        markers={[
          { x: q, y: zte, color: "var(--c-1)" },
          { x: q, y: ztm, color: "var(--c-2)" },
        ]}
        hoverFormatX={(x) => `f/fG = ${fmt(x, 3)}`}
        hoverFormatY={(y) => `${fmt(y, 4)} Ω`}
        ariaLabel="Feldwellenwiderstände Z_TE und Z_TM über f durch f_G, Annäherung an eta_0 bei hohen Frequenzen"
      >
        {({ sx, sy }) => (
          <text x={Math.round(sx(1.05))} y={Math.round(sy(ETA0) - 6)} fontSize={12} style={{ fill: "var(--fg-2)" }}>
            η₀ ≈ 377 Ω
          </text>
        )}
      </Plot>
      <Controls cols={1}>
        <Slider label={<M>{String.raw`f/f_\mathrm{G}`}</M>} value={q} onChange={setQ} min={1.01} max={4} step={0.01} format={(v) => fmt(v, 3)} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`Z_\mathrm{TE}`}</M>, value: `${fmt(zte, 4)} Ω`, color: "var(--c-1)" },
          { label: <M>{String.raw`Z_\mathrm{TM}`}</M>, value: `${fmt(ztm, 4)} Ω`, color: "var(--c-2)" },
          { label: <M>{String.raw`\sqrt{Z_\mathrm{TE}\,Z_\mathrm{TM}}`}</M>, value: `${fmt(Math.sqrt(zte * ztm), 4)} Ω` },
          { label: <M>{String.raw`Z_\mathrm{L}\ (\mathrm{TE}_{10},\ \text{X-Band})`}</M>, value: `${fmt(zLineTE10(zte, XBAND.a, XBAND.b), 4)} Ω` },
        ]}
      />
    </div>
  );
}
