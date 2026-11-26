import type { ReactNode } from "react";
import { M } from "@/components/math/Tex";
import { fmtFixed, fmtSI } from "@/lib/format";
import type { PegelInput, PegelResult } from "./physics";

/* Presets, Schrittfolge und Schritttexte für den interaktiven Pegelplan (Abb. 12.2). */

export type Unit = "dBm" | "dBW";
export type Mode = "ps" | "snr";
export type StepKey = "Ps" | "Lvs" | "Gs" | "Liso" | "Ge" | "Lve" | "kT" | "B" | "F" | "SNR";

export type Preset = { key: string; label: string; unit: Unit; inp: PegelInput };

export const PRESETS: Preset[] = [
  {
    // S. 249–251 (korrigierte Werte: 2,4 GHz, 15 dBi, 14 dBi, 114 dB, 2 MHz → 63 dBHz)
    key: "bsp",
    label: "Beispiel 2,4 GHz (S. 250)",
    unit: "dBm",
    inp: { psDbw: 5 - 30, snrDb: 20, lvs: 2, gs: 15, liso: 114, la: 0, ge: 14, lve: 2, fDb: 7, B: 2e6, T: 290 },
  },
  {
    // ursprünglich gedruckte (durchgestrichene) Angabe auf S. 249/250: 900 MHz, 8 dBi, 10 dBi, 20 kHz, 4,7 km
    key: "orig",
    label: "Ursprüngl. Angabe 900 MHz",
    unit: "dBm",
    inp: { psDbw: -13 - 30, snrDb: 20, lvs: 2, gs: 8, liso: 105, la: 0, ge: 10, lve: 2, fDb: 7, B: 20e3, T: 290 },
  },
  {
    // S. 260–272, Werte wie in der Pegelplan-Abbildung S. 262 (dort L_v,s = 2,5 dB)
    key: "jwst",
    label: "JWST-Downlink (S. 262)",
    unit: "dBW",
    inp: { psDbw: 16.4, snrDb: 15.2, lvs: 2.5, gs: 42.5, liso: 245.8, la: 2.8, ge: 77.1, lve: 0.8, fDb: 0, B: 40e6, T: 140 },
  },
];

/** Reihenfolge wie auf den JWST-Folien S. 263–270: vom Rauschen rückwärts zur Sendeleistung */
export const ORDER_PS: StepKey[] = ["kT", "B", "F", "SNR", "Lve", "Ge", "Liso", "Gs", "Lvs"];
/** Vorwärts: vom Sender zum Empfänger, dann Rauschen, dann SNR */
export const ORDER_SNR: StepKey[] = ["Ps", "Lvs", "Gs", "Liso", "Ge", "Lve", "kT", "B", "F", "SNR"];

const db = (v: number) => `${fmtFixed(v, 1)} dB`;

/** Beschreibung eines Schritts (für die Schritt-für-Schritt-Ansicht). */
export function stepText(k: StepKey, r: PegelResult, inp: PegelInput, unit: Unit, mode: Mode): ReactNode {
  const off = unit === "dBm" ? 30 : 0;
  const lv = (v: number) => `${fmtFixed(v + off, 1)} ${unit}`;
  const back = mode === "ps";
  const [ps, c1, eirp, c3, c4, pe] = r.chain;
  switch (k) {
    case "Ps":
      return <>Sendeleistung <M>{String.raw`P_s`}</M> = {lv(ps)} (gegeben).</>;
    case "kT":
      return (
        <>
          Rauschleistungsdichte <M>{String.raw`k_B T`}</M> = {fmtFixed(r.kT + off, 1)} {unit}/Hz mit T = {fmtFixed(inp.T, 0)} K
          (Gl. 12.12).
        </>
      );
    case "B":
      return (
        <>
          + Bandbreite B = {fmtFixed(r.bDb, 1)} dBHz ({fmtSI(inp.B, "Hz")}) → <M>{String.raw`k_B T B`}</M> = {lv(r.kTB)}.
        </>
      );
    case "F":
      return <>+ Rauschzahl F = {db(inp.fDb)} → <M>{String.raw`P_n`}</M> = {lv(r.pn)} (Gl. 12.14).</>;
    case "SNR":
      return back ? (
        <>+ <M>{String.raw`\mathit{SNR}_\text{min}`}</M> = {db(inp.snrDb)} → <M>{String.raw`P_{e,\min}`}</M> = {lv(pe)} (S. 247).</>
      ) : (
        <><M>{String.raw`\mathit{SNR} = P_e - P_n`}</M> = {db(r.snr)}.</>
      );
    case "Lve":
      return back ? (
        <>+ Empfangsverluste <M>{String.raw`L_{v,e}`}</M> = {db(inp.lve)} → {lv(c4)} am Ausgang der Empfangsantenne.</>
      ) : (
        <>− Empfangsverluste <M>{String.raw`L_{v,e}`}</M> = {db(inp.lve)} → <M>{String.raw`P_e`}</M> = {lv(pe)}.</>
      );
    case "Ge":
      return back ? (
        <>− Empfangsantennengewinn <M>{String.raw`G_e`}</M> = {fmtFixed(inp.ge, 1)} dBi → {lv(c3)} vor der Empfangsantenne.</>
      ) : (
        <>+ Empfangsantennengewinn <M>{String.raw`G_e`}</M> = {fmtFixed(inp.ge, 1)} dBi → {lv(c4)}.</>
      );
    case "Liso": {
      const sum = inp.la > 0 ? <M>{String.raw`L_\mathrm{ISO} + L_a`}</M> : <M>{String.raw`L_\mathrm{ISO}`}</M>;
      return back ? (
        <>+ {sum} = {db(inp.liso + inp.la)} → EIRP = {lv(eirp)}.</>
      ) : (
        <>− {sum} = {db(inp.liso + inp.la)} → {lv(c3)}.</>
      );
    }
    case "Gs":
      return back ? (
        <>− Sendeantennengewinn <M>{String.raw`G_s`}</M> = {fmtFixed(inp.gs, 1)} dBi → {lv(c1)} am Antenneneingang.</>
      ) : (
        <>+ Sendeantennengewinn <M>{String.raw`G_s`}</M> = {fmtFixed(inp.gs, 1)} dBi → EIRP = {lv(eirp)}.</>
      );
    case "Lvs":
      return back ? (
        <>+ Sendeverluste <M>{String.raw`L_{v,s}`}</M> = {db(inp.lvs)} → gesuchte Sendeleistung <M>{String.raw`P_s`}</M> = {lv(ps)}.</>
      ) : (
        <>− Sendeverluste <M>{String.raw`L_{v,s}`}</M> = {db(inp.lvs)} → {lv(c1)}.</>
      );
  }
}
