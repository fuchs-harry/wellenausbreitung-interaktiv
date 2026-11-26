"use client";

import { useState } from "react";
import { Button, Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { dbwToW, pegelplan, type PegelInput } from "./physics";
import { LevelDiagram } from "./LevelDiagram";
import { ORDER_PS, ORDER_SNR, PRESETS, stepText, type Mode, type StepKey, type Unit } from "./pegelData";

/** Interaktiver Pegelplan (Abb. 12.2) mit Presets „Beispiel 2,4 GHz“ und „JWST-Downlink“. */
export function Pegelplan() {
  const [presetKey, setPresetKey] = useState("bsp");
  const [unit, setUnit] = useState<Unit>("dBm");
  const [mode, setMode] = useState<Mode>("ps");
  const [inp, setInp] = useState<PegelInput>(PRESETS[0].inp);
  /** null = alles sichtbar, sonst Anzahl der gezeigten Schritte */
  const [step, setStep] = useState<number | null>(null);

  const r = pegelplan(inp, mode);
  const off = unit === "dBm" ? 30 : 0;
  const order = mode === "ps" ? ORDER_PS : ORDER_SNR;
  const show = (k: StepKey) => {
    if (step === null) return true;
    const i = order.indexOf(k);
    return i >= 0 && i < step;
  };

  const set = (key: keyof PegelInput) => (v: number) => setInp((p) => ({ ...p, [key]: v }));
  const lv = (v: number) => `${fmtFixed(v + off, 1)} ${unit}`;
  const db = (v: number) => `${fmtFixed(v, 1)} dB`;

  const changeMode = (m: Mode) => {
    // Werte so übernehmen, dass sich der Pegelplan beim Umschalten nicht ändert
    setInp((p) => (m === "snr" ? { ...p, psDbw: r.ps } : { ...p, snrDb: r.snr }));
    setMode(m);
    setStep(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.key}
            active={presetKey === p.key}
            onClick={() => {
              setPresetKey(p.key);
              setUnit(p.unit);
              setInp(p.inp);
              setMode("ps");
              setStep(null);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label="Gesucht"
          value={mode}
          onChange={changeMode}
          options={[
            { value: "ps", label: "Sendeleistung Pₛ" },
            { value: "snr", label: "SNR am Empfänger" },
          ]}
        />
        <Segmented
          label="Pegel in"
          value={unit}
          onChange={setUnit}
          options={[
            { value: "dBm", label: "dBm" },
            { value: "dBW", label: "dBW" },
          ]}
        />
      </div>

      <LevelDiagram r={r} inp={inp} unit={unit} show={show} />

      <div className="flex flex-col gap-2 rounded-lg border border-border px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setStep((s) => (s === null ? 1 : Math.max(1, s - 1)))}>‹ Zurück</Button>
          <Button onClick={() => setStep((s) => (s === null ? 1 : Math.min(order.length, s + 1)))}>Weiter ›</Button>
          <Button active={step === null} onClick={() => setStep(null)}>
            Alles zeigen
          </Button>
          <span className="text-xs text-fg-3">
            {step === null ? `Schritt für Schritt (${order.length} Schritte)` : `Schritt ${step} von ${order.length}`}
          </span>
        </div>
        <div className="min-h-[2.75rem] text-sm text-fg-2">
          {step === null
            ? mode === "ps"
              ? "Wie auf den JWST-Folien: vom Rauschen über das geforderte SNR rückwärts bis zur gesuchten Sendeleistung."
              : "Vorwärts: vom Sender über alle Verluste und Gewinne zum Empfänger, dann Rauschleistung und SNR."
            : stepText(order[step - 1], r, inp, unit, mode)}
        </div>
      </div>

      <Controls cols={3}>
        {mode === "ps" ? (
          <Slider label={<M>{String.raw`\mathit{SNR}_\text{min}`}</M>} value={inp.snrDb} onChange={set("snrDb")} min={0} max={40} step={0.1} format={db} />
        ) : (
          <Slider
            label={<>Sendeleistung <M>{String.raw`P_s`}</M></>}
            value={inp.psDbw + off}
            onChange={(v) => set("psDbw")(v - off)}
            min={-70 + off}
            max={60 + off}
            step={0.1}
            format={(v) => `${fmtFixed(v, 1)} ${unit}`}
          />
        )}
        <Slider label={<>Sendeverluste <M>{String.raw`L_{v,s}`}</M></>} value={inp.lvs} onChange={set("lvs")} min={0} max={10} step={0.1} format={db} />
        <Slider label={<>Sendegewinn <M>{String.raw`G_s`}</M></>} value={inp.gs} onChange={set("gs")} min={0} max={80} step={0.1} format={(v) => `${fmtFixed(v, 1)} dBi`} />
        <Slider label={<>Ausbreitung <M>{String.raw`L_\mathrm{ISO}`}</M></>} value={inp.liso} onChange={set("liso")} min={40} max={260} step={0.1} format={db} />
        <Slider label={<>Atmosphäre <M>{String.raw`L_a`}</M></>} value={inp.la} onChange={set("la")} min={0} max={10} step={0.1} format={db} />
        <Slider label={<>Empfangsgewinn <M>{String.raw`G_e`}</M></>} value={inp.ge} onChange={set("ge")} min={0} max={80} step={0.1} format={(v) => `${fmtFixed(v, 1)} dBi`} />
        <Slider label={<>Empfangsverluste <M>{String.raw`L_{v,e}`}</M></>} value={inp.lve} onChange={set("lve")} min={0} max={10} step={0.1} format={db} />
        <Slider label="Rauschzahl F" value={inp.fDb} onChange={set("fDb")} min={0} max={15} step={0.1} format={db} />
        <Slider label="Bandbreite B" value={inp.B} onChange={set("B")} min={100} max={1e9} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label="Rauschtemperatur T" value={inp.T} onChange={set("T")} min={10} max={1000} log format={(v) => `${fmt(v, 3)} K`} />
      </Controls>

      <Readout
        items={[
          { label: <M>{String.raw`P_s`}</M>, value: `${lv(r.ps)} = ${fmtSI(dbwToW(r.ps), "W")}`, color: "var(--c-8)" },
          { label: "EIRP", value: lv(r.eirp) },
          { label: <M>{String.raw`P_e`}</M>, value: lv(r.pe) },
          { label: <M>{String.raw`P_n`}</M>, value: lv(r.pn) },
          { label: "SNR", value: db(r.snr) },
          { label: <>L (12.8)</>, value: db(r.L) },
          { label: <><M>{String.raw`L_\mathrm{sys}`}</M> (12.11)</>, value: db(r.Lsys) },
          { label: <M>{String.raw`k_B T`}</M>, value: `${fmtFixed(r.kT + off, 1)} ${unit}/Hz` },
        ]}
      />
    </div>
  );
}
