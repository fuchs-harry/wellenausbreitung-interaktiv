"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { ERDBODEN, alphaApprox, etaE, surfaceWave, zWave } from "./physics";
import { dbFromNeperField, decadeTicks, fmtC, fmtHz, fmtLen, logGrid } from "./util";

const F_DOMAIN: [number, number] = [1e4, 1e8];

/** Abb. 2: k_z = β − jα exakt aus (5.3) gegen die Näherungen von S. 56 */
export function PropagationConstant() {
  const [sigma1, setSigma1] = useState<number>(ERDBODEN.sigma);
  const [epsR1, setEpsR1] = useState<number>(ERDBODEN.epsR);
  const [f, setF] = useState(2e5);

  const media = { epsR1, sigma1 };
  const dbkm = (alpha: number) => dbFromNeperField(alpha * 1000);

  const { exact, approx, yDom } = useMemo(() => {
    const fs = logGrid(F_DOMAIN[0], F_DOMAIN[1], 240);
    const ex: [number, number][] = [];
    const ap: [number, number][] = [];
    for (const fv of fs) {
      const sw = surfaceWave(fv, { epsR1, sigma1 });
      ex.push([fv, dbFromNeperField(-sw.kz.im * 1000)]);
      ap.push([fv, dbFromNeperField(alphaApprox(sw) * 1000)]);
    }
    const vals = ex.map((p) => p[1]).filter((v) => v > 0);
    const lo = 10 ** Math.floor(Math.log10(Math.min(...vals)));
    const hi = 10 ** Math.ceil(Math.log10(Math.max(...vals)) + 0.5);
    return { exact: ex, approx: ap, yDom: [lo, hi] as [number, number] };
  }, [epsR1, sigma1]);

  const sw = surfaceWave(f, media);
  const alpha = -sw.kz.im;
  const aAp = alphaApprox(sw);
  const beta = sw.kz.re;
  const zw2 = zWave(sw, 2);
  const fS1 = sigma1 / (2 * Math.PI * sw.eps1); // s1 = 1

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={300}
        ariaLabel="Dämpfung der Oberflächenwelle über der Frequenz: exakte Lösung aus Gleichung 5.3 und Näherung"
        x={{ domain: F_DOMAIN, log: true, label: "f", ticks: decadeTicks(F_DOMAIN[0], F_DOMAIN[1], 5), tickFormat: fmtHz }}
        y={{ domain: yDom, log: true, label: "α in dB/km", ticks: decadeTicks(yDom[0], yDom[1], 6), tickFormat: (v) => fmt(v, 2) }}
        series={[
          { points: exact, color: "var(--c-1)", label: "α exakt aus (5.3)" },
          { points: approx, color: "var(--c-2)", label: "α Näherung (S. 56)", dash: "6 4" },
        ]}
        vlines={fS1 > F_DOMAIN[0] && fS1 < F_DOMAIN[1] ? [{ at: fS1, label: "s₁ = 1", color: "var(--fg-3)" }] : []}
        markers={[{ x: f, y: dbkm(alpha), color: "var(--c-1)" }]}
        hoverFormatX={fmtHz}
        hoverFormatY={(v) => `${fmt(v, 3)} dB/km`}
      />
      <Controls cols={3}>
        <Slider label={<M>{String.raw`\sigma_1`}</M>} value={sigma1} onChange={setSigma1} min={1e-4} max={1} log format={(v) => fmtSI(v, "S/m", 3)} />
        <Slider label={<M>{String.raw`\varepsilon_{r1}`}</M>} value={epsR1} onChange={setEpsR1} min={1} max={80} step={0.5} format={(v) => fmt(v, 3)} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={F_DOMAIN[0]} max={F_DOMAIN[1]} log format={fmtHz} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`s_1`}</M>, value: fmt(sw.s1, 3) },
          { label: <M>{String.raw`\alpha`}</M>, value: `${fmt(dbkm(alpha), 3)} dB/km (Näh.: ${fmt(dbkm(aAp), 3)})` },
          { label: <M>{String.raw`\beta / k_{E2}`}</M>, value: fmt(beta / sw.kE2, 6) },
          { label: <M>{String.raw`\lambda = 2\pi/\beta`}</M>, value: fmtLen(2 * Math.PI / beta) },
          { label: <M>{String.raw`Z_{W2} = k_z/(\omega\delta_2)`}</M>, value: fmtC(zw2, 4, "Ω") },
          { label: <M>{String.raw`\eta_{E2}`}</M>, value: `${fmt(etaE(sw.eps2), 4)} Ω` },
          { label: <M>{String.raw`1/\alpha`}</M>, value: fmtLen(1 / alpha) },
          { label: "Dämpfung auf 100 km", value: `${fmt(dbFromNeperField(alpha * 1e5), 3)} dB` },
        ]}
      />
    </div>
  );
}
