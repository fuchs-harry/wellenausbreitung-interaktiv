"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Segmented, Slider, Toggle } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { seededRandom, TAU } from "@/lib/math";
import { PlaneWave, planeWaveSum, receivedPowerDb, standardNormal, wavelength } from "./physics";
import { r2 } from "./util";

const F = 900e6;
const LAMBDA = wavelength(F);
const PS = 20; // dBm
const GS = 0; // dB
const GE = 0; // dB
const D0 = 1; // m
const NPTS = 700;
const TRACK = 26; // m (wie S. 290)
const D_TRACK = 20; // m, Entfernung konstant
const KNOT = 4; // m Abstand der Stützstellen des lokalen Mittels (≈ 12 λ)

const line = (d: number, n: number) => receivedPowerDb(PS, GS, GE, LAMBDA, D0, d, n); // Gl. (13.21)

/** Drei Schwundmechanismen (S. 288): d⁻ⁿ (13.21), großräumig lognormal (13.22), kleinräumig Rayleigh (13.17). */
export function FadingMechanisms() {
  const [view, setView] = useState<"dist" | "track">("dist");
  const [n, setN] = useState(3.5);
  const [sigmaF, setSigmaF] = useState(6);
  const [small, setSmall] = useState(true);
  const [seed, setSeed] = useState(3);

  // random numbers (fixed per seed, so the sliders only rescale them)
  const rnd = useMemo(() => {
    const rng = seededRandom(5000 + seed * 104729);
    // (a) scatter over distance: log-uniform d, standard normal g for F, small-scale amplitude from 8 random phasors (13.3 model)
    const pts: { d: number; g: number; a2: number }[] = [];
    let ms = 0;
    for (let i = 0; i < NPTS; i++) {
      const d = 10 ** (2 * rng());
      const g = standardNormal(rng);
      let re = 0;
      let im = 0;
      for (let j = 0; j < 8; j++) {
        const p = TAU * rng();
        re += Math.cos(p);
        im += Math.sin(p);
      }
      const a2 = re * re + im * im;
      ms += a2;
      pts.push({ d, g, a2 });
    }
    ms /= NPTS;
    const scatter = pts.map((p) => ({ d: p.d, g: p.g, ss: 10 * Math.log10(p.a2 / ms) }));
    // (b) measurement track: knots of the local mean + 8 plane waves along the track (S. 281 model, y = 0)
    const knots = Array.from({ length: Math.ceil(TRACK / KNOT) + 2 }, () => standardNormal(rng));
    const waves: PlaneWave[] = Array.from({ length: 8 }, () => ({ A: 0.6 + 0.4 * rng(), alpha: TAU * rng(), Phi: TAU * rng() }));
    const nx = 2600;
    const xs: number[] = [];
    const mags: number[] = [];
    let ms2 = 0;
    for (let i = 0; i < nx; i++) {
      const x = (i / (nx - 1)) * TRACK;
      const e = planeWaveSum(waves, TAU / LAMBDA, x, 0);
      const m2 = e.re * e.re + e.im * e.im;
      xs.push(x);
      mags.push(m2);
      ms2 += m2;
    }
    ms2 /= nx;
    return { scatter, knots, xs, ssTrack: mags.map((m2) => 10 * Math.log10(m2 / ms2)) };
  }, [seed]);

  // local mean F(x): smooth (cosine) interpolation between Gaussian knots — drawing device only
  const fLocal = (x: number, Mv: number) => {
    const u = x / KNOT;
    const k = Math.floor(u);
    const w = (1 - Math.cos(Math.PI * (u - k))) / 2;
    return Mv + sigmaF * ((1 - w) * rnd.knots[k] + w * rnd.knots[k + 1]);
  };

  const Mtrack = line(D_TRACK, n);
  const trackPts: [number, number][] = rnd.xs.map((x, i) => [x, fLocal(x, Mtrack) + (small ? rnd.ssTrack[i] : 0)]);
  const yLoT = Math.floor((Mtrack - 40) / 10) * 10;
  const yHiT = Math.ceil((Mtrack + 22) / 10) * 10;

  return (
    <div className="flex flex-col gap-3">
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: "dist", label: "Über der Entfernung (S. 289)" },
          { value: "track", label: "Messstrecke, Entfernung konstant (S. 290)" },
        ]}
      />
      {view === "dist" ? (
        <Plot
          height={300}
          ariaLabel="Empfangsleistung in dBm über der Entfernung (logarithmisch) mit Streupunkten um die Gerade d hoch minus n"
          x={{ domain: [1, 100], label: "Entfernung d in m", log: true, ticks: [1, 2, 5, 10, 20, 50, 100], tickFormat: (v) => fmt(v, 3) }}
          y={{ domain: [-110, 0], label: "Empfangsleistung in dBm" }}
          series={[
            { fn: (d) => line(d, 2), color: "var(--fg-3)", dash: "6 4", label: "n = 2 (Freiraum)" },
            { fn: (d) => line(d, n), color: "var(--fg)", label: `n = ${fmtFixed(n, 1)}: Gebietsmittel M` },
          ]}
          under={(s) => (
            <g>
              {rnd.scatter.map((p, i) => {
                const y = line(p.d, n) + sigmaF * p.g + (small ? p.ss : 0);
                return <circle key={i} cx={r2(s.sx(p.d))} cy={r2(s.sy(y))} r={1.7} style={{ fill: "var(--c-s)", fillOpacity: 0.75 }} />;
              })}
            </g>
          )}
          legendPosition="bottom-left"
          hoverFormatX={(x) => `${fmt(x, 3)} m`}
          hoverFormatY={(y) => `${fmtFixed(y, 1)} dBm`}
        />
      ) : (
        <Plot
          height={300}
          ariaLabel="Empfangsleistung entlang einer 26 m langen Messstrecke bei konstanter Entfernung: Gebietsmittel, lokales Mittel und schneller Schwund"
          x={{ domain: [0, TRACK], label: "Weg entlang der Messstrecke in m" }}
          y={{ domain: [yLoT, yHiT], label: "Empfangsleistung in dBm" }}
          series={[
            { points: trackPts, color: "var(--c-s)", width: 1, label: "Empfangsleistung" },
            { fn: (x) => fLocal(x, Mtrack), color: "var(--c-2)", width: 2.5, label: "lokaler Mittelwert F" },
            { fn: () => Mtrack, color: "var(--fg)", dash: "8 5", label: "Gebietsmittelwert M" },
          ]}
          legendPosition="below"
          hoverFormatX={(x) => `${fmt(x, 3)} m`}
          hoverFormatY={(y) => `${fmtFixed(y, 1)} dBm`}
        />
      )}
      {view === "dist" && <Legend items={[{ label: "Messpunkte (Simulation)", color: "var(--c-s)" }]} />}
      <Controls cols={3}>
        <Slider label="Exponent n" value={n} onChange={setN} min={2} max={5} step={0.1} format={(v) => fmtFixed(v, 1)} />
        <Slider label={<>Streuung <M>{String.raw`\sigma_F`}</M> (großräumig)</>} value={sigmaF} onChange={setSigmaF} min={0} max={12} step={0.5} format={(v) => `${fmtFixed(v, 1)} dB`} />
        <div className="flex flex-col justify-center gap-2">
          <Toggle checked={small} onChange={setSmall} label="kleinräumiger Schwund (Rayleigh)" />
          <Button onClick={() => setSeed((s) => s + 1)}>Neue Messung</Button>
        </div>
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`P_e(d_0)`}</M>, value: `${fmtFixed(line(D0, n), 1)} dBm` },
          { label: <>Abnahme pro Dekade <M>{String.raw`10\,n`}</M></>, value: `${fmtFixed(10 * n, 0)} dB` },
          { label: <>M bei d = {D_TRACK} m</>, value: `${fmtFixed(Mtrack, 1)} dBm` },
          { label: <>tiefster kleinräumiger Einbruch (Strecke)</>, value: `${fmtFixed(Math.min(...rnd.ssTrack), 1)} dB` },
        ]}
      />
      <p className="text-xs text-fg-3">
        Annahmen: f = 900 MHz (λ = {fmtFixed(LAMBDA, 3)} m), P_S = {PS} dBm, G_S = G_E = 1, d₀ = 1 m. Kleinräumiger Schwund als Summe von 8 Wellen mit
        zufälliger Phase (Modell aus 13.3), Pegel in dB relativ zum quadratischen Mittel.
      </p>
    </div>
  );
}
