"use client";

import { useMemo, useState } from "react";
import { FieldMap } from "@/components/viz/FieldMap";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmtFixed } from "@/lib/format";
import { seededRandom, TAU } from "@/lib/math";
import {
  gaussPdf,
  meanSquare,
  PlaneWave,
  planeWaveSum,
  rayleighMean,
  rayleighMedian,
  rayleighPdf,
  riceK,
  ricePdf,
  riceSigmaFromMeanSquare,
  uniformPhasePdf,
  variance,
} from "./physics";
import { histogram, HistBars } from "./util";

const XL = 12; // region in wavelengths
const YL = 4;
const NX = 240;
const NY = 80;
const K = TAU; // coordinates in λ
const BINS = 48;

type View = "re" | "im" | "phase";

/** Überlagerung von N ebenen Wellen mit zufälligen A_i, α_i, Φ_i (Folie S. 281–287). */
export function PlaneWaveStatistics() {
  const [n, setN] = useState(8);
  const [aLos, setALos] = useState(0);
  const [seed, setSeed] = useState(6);
  const [view, setView] = useState<View>("re");

  const waves = useMemo(() => {
    const rng = seededRandom(1000 + seed * 7919);
    const list: PlaneWave[] = [];
    for (let i = 0; i < 30; i++) list.push({ A: 0.6 + 0.4 * rng(), alpha: TAU * rng(), Phi: TAU * rng() });
    return list;
  }, [seed]);

  const sim = useMemo(() => {
    const ws = waves.slice(0, n);
    if (aLos > 0) ws.push({ A: aLos, alpha: 0, Phi: 0 }); // LOS-Welle wie E₉ auf S. 286
    const N = NX * NY;
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    const mag = new Float64Array(N);
    const phase = new Float64Array(N);
    let maxMag = 0;
    for (let j = 0; j < NY; j++) {
      const y = ((j + 0.5) / NY) * YL;
      for (let i = 0; i < NX; i++) {
        const x = ((i + 0.5) / NX) * XL;
        const e = planeWaveSum(ws, K, x, y);
        const o = j * NX + i;
        re[o] = e.re;
        im[o] = e.im;
        mag[o] = Math.hypot(e.re, e.im);
        phase[o] = Math.atan2(e.im, e.re);
        if (mag[o] > maxMag) maxMag = mag[o];
      }
    }
    // σ aus dem quadratischen Mittelwert: NLOS (13.18) mean(a²) = 2σ², LOS (12.20) mean(a²) = 2σ² + A²
    // (mittelt Re und Im; σ_Re, σ_Im einzeln nach (13.14)–(13.16) siehe Readout)
    const sigma = riceSigmaFromMeanSquare(meanSquare(mag), aLos);
    const sigRe = Math.sqrt(variance(re));
    const sigIm = Math.sqrt(variance(im));
    const sorted = Array.from(mag).sort((a, b) => a - b);
    let sum = 0;
    for (let i = 0; i < N; i++) sum += mag[i];
    return { re, im, mag, phase, maxMag, sigma, sigRe, sigIm, meanA: sum / N, median: sorted[Math.floor(N / 2)] };
  }, [waves, n, aLos]);

  // left histogram: Re / Im / phase
  const left = useMemo(() => {
    if (view === "phase") {
      const bars = histogram(sim.phase, -Math.PI, Math.PI, BINS);
      return { bars, lo: -Math.PI, hi: Math.PI, theory: () => uniformPhasePdf, peak: uniformPhasePdf };
    }
    const arr = view === "re" ? sim.re : sim.im;
    let m = 0;
    for (let i = 0; i < arr.length; i++) m = Math.max(m, Math.abs(arr[i]));
    const R = Math.ceil(m * 1.05);
    const sd = Math.sqrt(variance(arr)); // (13.14)/(13.15)
    return { bars: histogram(arr, -R, R, BINS), lo: -R, hi: R, theory: (x: number) => gaussPdf(x, sd), peak: gaussPdf(0, sd) };
  }, [sim, view]);

  const aHi = Math.ceil(sim.maxMag * 1.05);
  const right = useMemo(() => histogram(sim.mag, 0, aHi, BINS), [sim, aHi]);
  const pdfA = (a: number) => (aLos > 0 ? ricePdf(a, aLos, sim.sigma) : rayleighPdf(a, sim.sigma));
  let rightPeak = 0;
  for (const b of right) rightPeak = Math.max(rightPeak, b.d);
  for (let i = 0; i <= 100; i++) rightPeak = Math.max(rightPeak, pdfA((i / 100) * aHi));
  let leftPeak = left.peak;
  for (const b of left.bars) leftPeak = Math.max(leftPeak, b.d);

  const lookup = (x: number, y: number) => {
    const i = Math.min(NX - 1, Math.max(0, Math.floor((x / XL) * NX)));
    const j = Math.min(NY - 1, Math.max(0, Math.floor((y / YL) * NY)));
    return sim.mag[j * NX + i];
  };

  const viewLabel = view === "re" ? "Re(E)" : view === "im" ? "Im(E)" : "Phase φ";
  const K_ = riceK(aLos, sim.sigma);

  return (
    <div className="flex flex-col gap-3">
      <FieldMap
        height={210}
        xDomain={[0, XL]}
        yDomain={[0, YL]}
        xLabel="x / λ"
        yLabel="y / λ"
        colormap="sequential"
        range={[0, sim.maxMag]}
        colorbarLabel="|E|"
        cell={3}
        value={lookup}
        ariaLabel="Betrag des Gesamtfeldes |E| aus N überlagerten ebenen Wellen in einem Gebiet von 12 mal 4 Wellenlängen"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-2">
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: "re", label: "Re(E)" },
              { value: "im", label: "Im(E)" },
              { value: "phase", label: "Phase" },
            ]}
          />
          <Plot
            height={210}
            ariaLabel={`Histogramm von ${viewLabel} mit theoretischer Verteilungsdichte`}
            x={{
              domain: [left.lo, left.hi],
              label: viewLabel,
              ticks: view === "phase" ? [-Math.PI, 0, Math.PI] : undefined,
              tickFormat: view === "phase" ? (v) => (v < -1 ? "−π" : v > 1 ? "π" : "0") : undefined,
            }}
            y={{ domain: [0, leftPeak * 1.15], label: `p(${viewLabel})` }}
            series={[{ fn: left.theory, color: "var(--c-2)", label: view === "phase" ? "1/2π" : "Gl. (13.13)" }]}
            under={(s) => <HistBars s={s} bars={left.bars} color="var(--c-1)" />}
            legend={false}
            hoverFormatY={(v) => fmtFixed(v, 3)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex h-[34px] items-center text-sm text-fg-2">
            Amplitude <span className="mx-1 font-mono">a = |E|</span> – {aLos > 0 ? "Rice (12.19)" : "Rayleigh (13.17)"}
          </div>
          <Plot
            height={210}
            ariaLabel="Histogramm der Amplitude |E| mit Rayleigh- bzw. Rice-Verteilung"
            x={{ domain: [0, aHi], label: "a = |E|" }}
            y={{ domain: [0, rightPeak * 1.15], label: "p(a)" }}
            series={[{ fn: pdfA, color: "var(--c-2)", label: aLos > 0 ? "Gl. (12.19)" : "Gl. (13.17)" }]}
            vlines={
              aLos > 0
                ? [{ at: aLos, color: "var(--fg-3)", label: "A" }]
                : [
                    { at: rayleighMean(sim.sigma), color: "var(--fg-3)", label: "ā", dash: "none" },
                    { at: rayleighMedian(sim.sigma), color: "var(--fg-3)", dash: "2 3" },
                  ]
            }
            under={(s) => <HistBars s={s} bars={right} color="var(--c-1)" />}
            legend={false}
            hoverFormatY={(v) => fmtFixed(v, 3)}
          />
        </div>
      </div>
      <Legend
        items={[
          { label: "Simulation (Histogramm)", color: "var(--c-1)" },
          { label: "Verteilungsdichte aus dem Skriptum", color: "var(--c-2)" },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setSeed((s) => s + 1)}>Neue Zufallswellen</Button>
        <Button active={aLos === 0} onClick={() => setALos(0)}>NLOS (keine direkte Welle)</Button>
        <Button active={aLos === 5} onClick={() => setALos(5)}>LOS wie S. 286 (A = 5)</Button>
      </div>
      <Controls>
        <Slider label="Anzahl N der Streuwellen" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={24} step={1} format={(v) => fmtFixed(v, 0)} />
        <Slider label="Amplitude A der direkten Welle (LOS)" value={aLos} onChange={setALos} min={0} max={8} step={0.1} format={(v) => fmtFixed(v, 1)} />
      </Controls>
      <div className="font-mono text-xs text-fg-3">
        {waves.slice(0, Math.min(n, 3)).map((w, i) => (
          <div key={i}>
            E{i + 1}: A = {fmtFixed(w.A, 2)} · α = {fmtFixed((w.alpha * 180) / Math.PI, 0)}° · Φ = {fmtFixed((w.Phi * 180) / Math.PI, 0)}°
          </div>
        ))}
        {n > 3 && <div>… (insgesamt {n} Streuwellen{aLos > 0 ? ` + LOS-Welle mit α = 0°, Φ = 0°` : ""})</div>}
      </div>
      <Readout
        items={
          aLos > 0
            ? [
                { label: <M>{String.raw`\sigma = \sqrt{(\overline{a^2}-A^2)/2}`}</M>, value: fmtFixed(sim.sigma, 2) },
                { label: <M>{String.raw`K = A^2/2\sigma^2`}</M>, value: `${fmtFixed(K_, 2)} (${fmtFixed(10 * Math.log10(K_), 1)} dB)` },
                { label: <>Mittelwert ā (Simulation)</>, value: fmtFixed(sim.meanA, 2) },
                { label: <M>{String.raw`\overline{a^2}`}</M>, value: fmtFixed(meanSquare(sim.mag), 2) },
              ]
            : [
                { label: <M>{String.raw`\sigma = \sqrt{\overline{a^2}/2}`}</M>, value: fmtFixed(sim.sigma, 2) },
                { label: <M>{String.raw`\sqrt{\overline{\mathrm{Re}(E)^2}},\ \sqrt{\overline{\mathrm{Im}(E)^2}}`}</M>, value: `${fmtFixed(sim.sigRe, 2)} · ${fmtFixed(sim.sigIm, 2)}` },
                { label: <>ā: Simulation vs. <M>{String.raw`\sigma\sqrt{\pi/2}`}</M></>, value: `${fmtFixed(sim.meanA, 2)} vs. ${fmtFixed(rayleighMean(sim.sigma), 2)}` },
                { label: <>a₅₀: Simulation vs. 1,18σ</>, value: `${fmtFixed(sim.median, 2)} vs. ${fmtFixed(rayleighMedian(sim.sigma), 2)}` },
              ]
        }
      />
    </div>
  );
}
