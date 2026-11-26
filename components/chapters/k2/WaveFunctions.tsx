"use client";

import { useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt } from "@/lib/format";
import { TAU } from "@/lib/math";
import { HKind, hEnvelope, hValue, instantaneous } from "./physics";

type KzType = "reell" | "imaginär" | "komplex" | "null";

/** Folie 24: Tabelle der Lösungsfunktionen h(k_z z) — Spalten "Darstellung" und "physikalische Bedeutung". */
/** Rundung auf 6 Nachkommastellen: identische SSR- und Client-Koordinaten (Hydration). */
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const TABLE: Record<HKind, { tex: string; rep: Record<Exclude<KzType, "null">, string>; meaning: Record<Exclude<KzType, "null">, string> }> = {
  expm: {
    tex: String.raw`\e^{-\j k_z z}`,
    rep: { reell: String.raw`\e^{-\j\beta z}`, imaginär: String.raw`\e^{-\alpha z}`, komplex: String.raw`\e^{-\alpha z}\,\e^{-\j\beta z}` },
    meaning: { reell: "Wanderwelle in +z", imaginär: "evaneszentes Feld, abklingend", komplex: "gedämpfte Welle" },
  },
  expp: {
    tex: String.raw`\e^{+\j k_z z}`,
    rep: { reell: String.raw`\e^{+\j\beta z}`, imaginär: String.raw`\e^{+\alpha z}`, komplex: String.raw`\e^{+\alpha z}\,\e^{+\j\beta z}` },
    meaning: { reell: "Wanderwelle in −z", imaginär: "evaneszentes Feld, anklingend", komplex: "gedämpfte Welle" },
  },
  sin: {
    tex: String.raw`\sin(k_z z)`,
    rep: {
      reell: String.raw`\sin(\beta z)`,
      imaginär: String.raw`-\j\sinh(\alpha z)`,
      komplex: String.raw`\sin(\beta z)\cosh(\alpha z) - \j\cos(\beta z)\sinh(\alpha z)`,
    },
    meaning: { reell: "stehende Welle", imaginär: "zwei evaneszente Felder", komplex: "gegenläufige gedämpfte Wellen" },
  },
  cos: {
    tex: String.raw`\cos(k_z z)`,
    rep: {
      reell: String.raw`\cos(\beta z)`,
      imaginär: String.raw`\cosh(\alpha z)`,
      komplex: String.raw`\cos(\beta z)\cosh(\alpha z) + \j\sin(\beta z)\sinh(\alpha z)`,
    },
    meaning: { reell: "stehende Welle", imaginär: "zwei evaneszente Felder", komplex: "gegenläufige gedämpfte Wellen" },
  },
};

const Z_MAX = 2; // m

/**
 * Animation der Lösungsfunktionen h(k_z z) aus Gl. (2.38) / Folie 23–24 mit k_z = β − jα:
 * Momentanwert Re{h(k_z z) e^{jωt}} (Folie 8) und Hüllkurve ±|h(k_z z)|.
 */
export function WaveFunctions() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [kind, setKind] = useState<HKind>("expm");
  const [beta, setBeta] = useState(TAU);
  const [alpha, setAlpha] = useState(0.8);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
  const wt = TAU * 0.4 * t;

  const type: KzType = alpha === 0 && beta === 0 ? "null" : alpha === 0 ? "reell" : beta === 0 ? "imaginär" : "komplex";
  const row = TABLE[kind];

  // Achsenbereich aus dem Maximum der Hüllkurve
  let envMax = 0;
  for (let i = 0; i <= 200; i++) envMax = Math.max(envMax, hEnvelope(kind, beta, alpha, (Z_MAX * i) / 200));
  const ylim = r6(Math.max(1, envMax) * 1.1);

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Segmented
        value={kind}
        onChange={setKind}
        label={<span>Lösungsfunktion <M>{String.raw`h(k_z z)`}</M> (Folie 23/24)</span>}
        options={(Object.keys(TABLE) as HKind[]).map((k) => ({ value: k, label: <M>{TABLE[k].tex}</M> }))}
      />
      <Plot
        height={280}
        ariaLabel="Momentanwert Re{h(k_z z) e^{jωt}} über z mit Hüllkurve ±|h|"
        x={{ domain: [0, Z_MAX], label: "z in m" }}
        y={{ domain: [-ylim, ylim], label: "Momentanwert" }}
        series={[
          { fn: (z) => instantaneous(hValue(kind, beta, alpha, z), wt), color: "var(--c-1)", label: "Momentanwert", width: 2.5, samples: 500 },
          { fn: (z) => hEnvelope(kind, beta, alpha, z), color: "var(--fg-3)", label: "Hüllkurve ±|h|", dash: "5 4", width: 1.5 },
          { fn: (z) => -hEnvelope(kind, beta, alpha, z), color: "var(--fg-3)", dash: "5 4", width: 1.5, noHover: true },
        ]}
        hoverFormatX={(z) => `${fmt(z, 3)} m`}
        hoverFormatY={(v) => fmt(v, 3)}
      />
      <div className="rounded-lg border border-border bg-surface-2/60 px-4 py-3 text-sm">
        {type === "null" ? (
          <span className="text-fg-2">
            <M>{String.raw`k_z = 0`}</M>: kein Wellenvorgang (h ist konstant).
          </span>
        ) : (
          <div className="flex flex-col gap-1">
            <div className="text-fg-2">
              <M>{String.raw`k_z = \beta - \j\alpha`}</M> ist <strong className="text-fg">{type}</strong> →{" "}
              <M>{`${row.tex} = ${row.rep[type]}`}</M>
            </div>
            <div className="text-fg">
              Physikalische Bedeutung (Folie 24): <strong>{row.meaning[type]}</strong>
            </div>
          </div>
        )}
      </div>
      <Controls>
        <Slider label={<span>Phasenkonstante <M>{String.raw`\beta`}</M></span>} value={beta} onChange={setBeta} min={0} max={4 * Math.PI} step={0.05} format={(v) => `${fmt(v, 3)} rad/m`} />
        <Slider label={<span>Dämpfungskonstante <M>{String.raw`\alpha`}</M></span>} value={alpha} onChange={setAlpha} min={0} max={2.5} step={0.05} format={(v) => `${fmt(v, 3)} 1/m`} />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button active={type === "reell"} onClick={() => { setBeta(TAU); setAlpha(0); }}>
            <M>{String.raw`k_z`}</M>&nbsp;reell
          </Button>
          <Button active={type === "imaginär"} onClick={() => { setBeta(0); setAlpha(1.5); }}>
            <M>{String.raw`k_z`}</M>&nbsp;imaginär
          </Button>
          <Button active={type === "komplex"} onClick={() => { setBeta(TAU); setAlpha(0.8); }}>
            <M>{String.raw`k_z`}</M>&nbsp;komplex
          </Button>
        </div>
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`k_z`}</M>, value: `${fmt(beta, 3)} − j${fmt(alpha, 3)} 1/m` },
          { label: <M>{String.raw`\j k_z = \alpha + \j\beta`}</M>, value: `${fmt(alpha, 3)} + j${fmt(beta, 3)} 1/m` },
        ]}
      />
    </div>
  );
}
