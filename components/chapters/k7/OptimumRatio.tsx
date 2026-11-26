"use client";

import { ReactNode, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { clamp } from "@/lib/math";
import { argMin, attenuationShape, powerShape, voltageShape, zlTimesSqrtEr } from "./physics";

const X0 = 1.0001;
const X1 = 7;

// Optima numerisch aus den Funktionen von Abb. 7.4 bzw. S. 153
const X_ALPHA = argMin(attenuationShape, 1.2, 7); // ≈ 3,6 (S. 151)
const X_U = argMin((x) => -voltageShape(x), 1.2, 7); // max. Spannungsfestigkeit (S. 153)
const X_P = argMin((x) => -powerShape(x), 1.1, 7); // ≈ 1,65 (Abb. 7.4, handschriftlich)

type Target = { id: string; label: string; x: number; color: string };
const TARGETS: Target[] = [
  { id: "a", label: "minimale Dämpfung", x: X_ALPHA, color: "var(--c-1)" },
  { id: "u", label: "max. Spannungsfestigkeit", x: X_U, color: "var(--c-2)" },
  { id: "p", label: "max. Leistung", x: X_P, color: "var(--c-3)" },
];

function Panel({
  title,
  fn,
  yDomain,
  x,
  setX,
  opt,
  yFmt,
}: {
  title: ReactNode;
  fn: (x: number) => number;
  yDomain: [number, number];
  x: number;
  setX: (v: number) => void;
  opt?: Target;
  yFmt: (v: number) => string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-sm text-fg-2">{title}</div>
      <Plot
        height={200}
        x={{ domain: [1, X1], label: "rₐ / rᵢ" }}
        y={{ domain: yDomain, tickFormat: yFmt }}
        series={[{ fn: (xx) => (xx < X0 ? NaN : fn(xx)), color: "var(--fg-2)", samples: 300 }]}
        vlines={[
          ...(opt ? [{ at: opt.x, color: opt.color, label: fmt(opt.x, 3) }] : []),
          { at: x, color: "var(--fg)", dash: "1 0" },
        ]}
        markers={[
          ...(opt ? [{ x: opt.x, y: fn(opt.x), color: opt.color, r: 4 }] : []),
          { x, y: fn(x), color: "var(--fg)", r: 4 },
        ]}
        hoverFormatX={(xx) => fmt(xx, 3)}
        hoverFormatY={yFmt}
        onPointerData={(xx) => setX(clamp(xx, 1.05, X1))}
        margin={{ left: 46 }}
        ariaLabel="Teilbild von Abb. 7.4 als Funktion von r_a/r_i"
      />
    </div>
  );
}

/** Fig. 7.3 / Abb. 7.4: Dämpfung, Spannungsfestigkeit, Leistung und Z_L√εr über r_a/r_i. */
export function OptimumRatio() {
  const [x, setX] = useState(2);
  const [er, setEr] = useState(1);
  const tA = TARGETS[0];
  const tU = TARGETS[1];
  const tP = TARGETS[2];
  const z = zlTimesSqrtEr(x);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5">
        {TARGETS.map((t) => (
          <Button key={t.id} active={Math.abs(x - t.x) < 1e-6} onClick={() => setX(t.x)}>
            {t.label}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        <Panel
          title={<>Dämpfung <M>{String.raw`\alpha_R \propto \frac{1 + r_a/r_i}{\ln r_a/r_i}`}</M> (festes <M>{String.raw`r_a`}</M>)</>}
          fn={attenuationShape}
          yDomain={[3, 6]}
          x={x}
          setX={setX}
          opt={tA}
          yFmt={(v) => fmt(v, 3)}
        />
        <Panel
          title={<>Spannungsfestigkeit <M>{String.raw`\frac{U_\mathrm{max}}{E_\mathrm{max} r_a} = \frac{\ln r_a/r_i}{r_a/r_i}`}</M></>}
          fn={voltageShape}
          yDomain={[0, 0.45]}
          x={x}
          setX={setX}
          opt={tU}
          yFmt={(v) => fmt(v, 3)}
        />
        <Panel
          title={<>transportierte Leistung <M>{String.raw`P \propto \frac{\ln r_a/r_i}{(r_a/r_i)^2}`}</M></>}
          fn={powerShape}
          yDomain={[0, 0.25]}
          x={x}
          setX={setX}
          opt={tP}
          yFmt={(v) => fmt(v, 3)}
        />
        <div className="flex flex-col gap-1">
          <div className="text-sm text-fg-2">
            Leitungswellenwiderstand <M>{String.raw`Z_L\sqrt{\varepsilon_r} = \frac{\eta_0}{2\pi}\ln\frac{r_a}{r_i}`}</M> in Ω
          </div>
          <Plot
            height={200}
            x={{ domain: [1, X1], label: "rₐ / rᵢ" }}
            y={{ domain: [0, 120] }}
            series={[{ fn: zlTimesSqrtEr, color: "var(--fg-2)", samples: 200 }]}
            hlines={TARGETS.map((t) => ({ at: zlTimesSqrtEr(t.x), color: t.color, label: `${fmt(zlTimesSqrtEr(t.x), 2)} Ω` }))}
            vlines={[{ at: x, color: "var(--fg)", dash: "1 0" }]}
            markers={[
              ...TARGETS.map((t) => ({ x: t.x, y: zlTimesSqrtEr(t.x), color: t.color, r: 4 })),
              { x, y: z, color: "var(--fg)", r: 4 },
            ]}
            hoverFormatX={(xx) => fmt(xx, 3)}
            hoverFormatY={(v) => `${fmt(v, 3)} Ω`}
            onPointerData={(xx) => setX(clamp(xx, 1.05, X1))}
            margin={{ left: 46 }}
            ariaLabel="Z_L mal Wurzel εr als Funktion von r_a/r_i mit den drei Optima"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        <Slider label={<M>{String.raw`r_a/r_i`}</M>} value={x} onChange={setX} min={1.05} max={X1} step={0.001} format={(v) => fmt(v, 3)} />
        <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={10} step={0.01} />
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`Z_L\sqrt{\varepsilon_r}`}</M>, value: `${fmt(z, 3)} Ω` },
          { label: <M>{String.raw`Z_L`}</M>, value: `${fmt(z / Math.sqrt(er), 3)} Ω` },
          { label: "Optimum Dämpfung", value: `${fmt(tA.x, 3)} → ${fmt(zlTimesSqrtEr(tA.x) / Math.sqrt(er), 3)} Ω`, color: tA.color },
          { label: "Optimum Spannung", value: `${fmt(tU.x, 3)} → ${fmt(zlTimesSqrtEr(tU.x) / Math.sqrt(er), 3)} Ω`, color: tU.color },
          { label: "Optimum Leistung", value: `${fmt(tP.x, 3)} → ${fmt(zlTimesSqrtEr(tP.x) / Math.sqrt(er), 3)} Ω`, color: tP.color },
        ]}
      />
    </div>
  );
}
