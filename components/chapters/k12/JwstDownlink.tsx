"use client";

import { ReactNode, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { dbwToW, dishAe, gainFromAe, lambdaOf, lIso, pegelplan, toDb } from "./physics";

/* Feste Daten des JWST-Downlinks (S. 260/261, Pegelplan-Abb. S. 262) */
const DS = 0.6; // Sendespiegel Ø in m
const WS = 0.675; // Flächenwirkungsgrad Sendespiegel
const DE = 34; // Empfangsspiegel Ø in m (DSN)
const WE = 0.6;
const LVS = 2.5; // wie in Abb. S. 262 (Tabelle: 2,6 dB)
const LA = 2.8;
const LVE = 0.8;
const SNR = 15.2; // 5,1 dB + 10,1 dB Reserve
const TAE = 140;

function link(f: number, d: number, B: number) {
  const lam = lambdaOf(f);
  const gs = toDb(gainFromAe(dishAe(DS, WS), lam)); // Gl. (12.5) mit A_e = w·D²π/4
  const ge = toDb(gainFromAe(dishAe(DE, WE), lam));
  const liso = lIso(lam, d); // Gl. (12.10)
  const r = pegelplan({ psDbw: 0, snrDb: SNR, lvs: LVS, gs, liso, la: LA, ge, lve: LVE, fDb: 0, B, T: TAE }, "ps");
  return { lam, gs, ge, liso, r };
}

const fTick = (v: number) => fmtSI(v, "Hz");

/** JWST: aus den Systemdaten die Pegelplan-Einträge und die nötige Sendeleistung. */
export function JwstDownlink() {
  const [f, setF] = useState(25.9e9);
  const [d, setD] = useState(1.8e9);
  const [B, setB] = useState(40e6);

  const L = link(f, d, B);
  const atSlide = Math.abs(f - 25.9e9) < 1e6 && Math.abs(d - 1.8e9) < 1e6 && Math.abs(B - 40e6) < 1e3;

  const rows: [ReactNode, string, string, string][] = [
    [<M key="l">{String.raw`\lambda = c_0/f`}</M>, "", fmtSI(L.lam, "m"), "12 mm"],
    [<M key="gs">{String.raw`G_s`}</M>, "(12.5), Ø 0,6 m, w = 0,675", `${fmtFixed(L.gs, 1)} dBi`, "42,5 dBi"],
    [<M key="ge">{String.raw`G_e`}</M>, "(12.5), Ø 34 m, w = 0,6", `${fmtFixed(L.ge, 1)} dBi`, "77,1 dBi"],
    [<M key="li">{String.raw`L_\mathrm{iso}`}</M>, "(12.10)", `${fmtFixed(L.liso, 1)} dB`, "245,8 dB"],
    [<M key="kt">{String.raw`k_B T_\text{ä}`}</M>, "(12.12), 140 K", `${fmtFixed(L.r.kT, 1)} dBW/Hz`, "−207,1 dBW/Hz"],
    [<M key="b">{String.raw`B`}</M>, "", `${fmtFixed(L.r.bDb, 1)} dBHz`, "76,0 dBHz"],
    [<M key="pn">{String.raw`P_n`}</M>, "(12.14)", `${fmtFixed(L.r.pn, 1)} dBW`, "−131,1 dBW"],
    [<M key="pe">{String.raw`P_e = P_n + \mathit{SNR}`}</M>, "S. 247", `${fmtFixed(L.r.pe, 1)} dBW`, "−115,9 dBW"],
    [<M key="ei">{String.raw`\mathrm{EIRP}`}</M>, "", `${fmtFixed(L.r.eirp, 1)} dBW`, "56,4 dBW"],
    [<M key="ps">{String.raw`P_s`}</M>, "Pegelplan", `${fmtFixed(L.r.ps, 1)} dBW = ${fmt(dbwToW(L.r.ps), 3)} W`, "16,4 dBW = 43,7 W"],
  ];

  return (
    <div className="flex flex-col gap-4">
      <Plot
        height={280}
        ariaLabel="Benötigte Sendeleistung des JWST in dBW über der Frequenz bei festen Spiegeldurchmessern"
        x={{ domain: [1e9, 1e11], label: "Frequenz f", log: true, tickFormat: fTick }}
        y={{ domain: [-30, 60], label: "nötige Pₛ in dBW", ticks: [-20, 0, 20, 40, 60] }}
        series={[{ fn: (x) => link(x, d, B).r.ps, color: "var(--c-s)", label: "Pₛ für SNR = 15,2 dB" }]}
        legend={false}
        markers={[{ x: f, y: L.r.ps, color: "var(--c-s)", label: `${fmtFixed(L.r.ps, 1)} dBW` }]}
        vlines={[{ at: 25.9e9, color: "var(--fg-3)", label: "25,9 GHz" }]}
        hoverFormatX={(v) => fmtSI(v, "Hz")}
        hoverFormatY={(v) => `${fmtFixed(v, 1)} dBW`}
      />
      <Controls cols={3}>
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e9} max={1e11} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label="Entfernung d" value={d} onChange={setD} min={0.5e9} max={2e9} step={0.01e9} format={(v) => `${fmt(v / 1e9, 3)}·10⁹ m`} />
        <Slider label="Bandbreite B" value={B} onChange={setB} min={1e6} max={200e6} log format={(v) => fmtSI(v, "Hz")} />
      </Controls>
      <div>
        <Button
          active={atSlide}
          onClick={() => {
            setF(25.9e9);
            setD(1.8e9);
            setB(40e6);
          }}
        >
          Werte der Folie (25,9 GHz, 1,8·10⁹ m, 40 MHz)
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg bg-surface-2 px-3 py-2">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="text-left text-xs text-fg-3">
              <th className="py-1 pr-3 font-medium">Größe</th>
              <th className="py-1 pr-3 font-medium">aus</th>
              <th className="py-1 pr-3 font-medium">berechnet</th>
              <th className="py-1 font-medium">Folie</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([q, src, val, slide], i) => (
              <tr key={i} className="border-t border-border">
                <td className="py-1 pr-3 text-fg-2">{q}</td>
                <td className="py-1 pr-3 text-xs text-fg-3">{src}</td>
                <td className="py-1 pr-3 font-mono tabular-nums text-fg">{val}</td>
                <td className={`py-1 font-mono tabular-nums ${atSlide ? "text-fg-2" : "text-fg-3"}`}>{slide}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
