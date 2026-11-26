"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtExp, fmtFixed, fmtSI } from "@/lib/format";
import { kTDbwHz, pnDbw, T_REF, toDb } from "./physics";

type Mode = "F" | "T";

const bTick = (v: number) => fmtSI(v, "Hz");

/** Rauschleistung über der Bandbreite, Gl. (12.12)–(12.14), und P_e,min (S. 247). */
export function NoisePower() {
  const [mode, setMode] = useState<Mode>("F");
  const [B, setB] = useState(2e6);
  const [fDb, setFDb] = useState(7);
  const [Tae, setTae] = useState(140);
  const [snr, setSnr] = useState(20);

  // Modus F: T = 290 K mit Rauschzahl F (Gl. 12.13); Modus T_ä: F = 1 (Gl. 12.12 mit T_ä)
  const T = mode === "F" ? T_REF : Tae;
  const F = mode === "F" ? fDb : 0;
  const pnDbm = (b: number) => pnDbw(T, b, F) + 30;
  const pn = pnDbm(B);
  const peMin = pn + snr; // S. 247

  const preset = (m: Mode, b: number, x: number, s: number) => {
    setMode(m);
    setB(b);
    if (m === "F") setFDb(x);
    else setTae(x);
    setSnr(s);
  };

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "F", label: "Zusatzrauschzahl F (T = 290 K)" },
          { value: "T", label: "äquivalente Rauschtemperatur Tä" },
        ]}
      />
      <Plot
        height={300}
        ariaLabel="Rauschleistung in dBm über der Bandbreite (logarithmisch) mit Referenz kB mal 290 K mal B und minimaler Empfangsleistung"
        x={{ domain: [1, 1e9], label: "Bandbreite B", log: true, ticks: [1, 1e3, 1e6, 1e9], tickFormat: bTick }}
        y={{ domain: [-180, -40], label: "Leistung in dBm" }}
        series={[
          { fn: (b) => pnDbw(T_REF, b, 0) + 30, color: "var(--fg-3)", label: "k_B·290 K·B", dash: "5 4", width: 1.5 },
          { fn: pnDbm, color: "var(--c-1)", label: "Pₙ" },
          { fn: (b) => pnDbm(b) + snr, color: "var(--c-2)", label: "Pₑ,min = Pₙ + SNR_min", dash: "2 3" },
        ]}
        markers={[
          { x: B, y: pn, color: "var(--c-1)", label: `${fmtFixed(pn, 1)} dBm` },
          { x: B, y: peMin, color: "var(--c-2)" },
        ]}
        vlines={[{ at: B, color: "var(--fg-3)", dash: "2 3" }]}
        hoverFormatX={(v) => fmtSI(v, "Hz")}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dBm`}
      />
      <div className="flex flex-wrap gap-2">
        <Button active={mode === "F" && Math.abs(B - 2e6) < 1 && fDb === 7} onClick={() => preset("F", 2e6, 7, 20)}>
          Beispiel 2,4 GHz: 2 MHz, F = 7 dB
        </Button>
        <Button active={mode === "T" && Math.abs(B - 40e6) < 1 && Tae === 140} onClick={() => preset("T", 40e6, 140, 15.2)}>
          JWST: 40 MHz, Tä = 140 K
        </Button>
      </div>
      <Controls cols={3}>
        <Slider label="Bandbreite B" value={B} onChange={setB} min={1} max={1e9} log format={(v) => fmtSI(v, "Hz")} />
        {mode === "F" ? (
          <Slider label="Rauschzahl F" value={fDb} onChange={setFDb} min={0} max={15} step={0.1} format={(v) => `${fmtFixed(v, 1)} dB`} />
        ) : (
          <Slider label={<M>{String.raw`T_\text{ä}`}</M>} value={Tae} onChange={setTae} min={10} max={3000} log format={(v) => `${fmt(v, 3)} K`} />
        )}
        <Slider label={<M>{String.raw`\mathit{SNR}_\text{min}`}</M>} value={snr} onChange={setSnr} min={0} max={30} step={0.1} format={(v) => `${fmtFixed(v, 1)} dB`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`k_B T`}</M>, value: `${fmtFixed(kTDbwHz(T) + 30, 1)} dBm/Hz = ${fmtFixed(kTDbwHz(T), 1)} dBW/Hz` },
          { label: <>B in dBHz</>, value: `${fmtFixed(toDb(B), 1)} dBHz` },
          { label: <M>{String.raw`P_n`}</M>, value: `${fmtFixed(pn, 1)} dBm = ${fmtFixed(pn - 30, 1)} dBW`, color: "var(--c-1)" },
          { label: <M>{String.raw`P_n`}</M>, value: `${fmtExp(10 ** ((pn - 30) / 10), 3)} W` },
          { label: <M>{String.raw`P_{e,\min}`}</M>, value: `${fmtFixed(peMin, 1)} dBm = ${fmtFixed(peMin - 30, 1)} dBW`, color: "var(--c-2)" },
          { label: <>F in dB</>, value: `${fmtFixed(F, 1)} dB` },
        ]}
      />
    </div>
  );
}
