"use client";

import { useMemo, useRef, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Legend, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { clamp, seededRandom } from "@/lib/math";
import { meanDelay, rmsDelaySpread, strongISI } from "./physics";
import { r2, Stems } from "./util";

type P = { tau: number; P: number }; // tau in ns
const DEFAULT: P[] = [
  { tau: 17, P: 1 },
  { tau: 21, P: 0.7 },
  { tau: 26, P: 0.45 },
  { tau: 31, P: 0.6 },
  { tau: 37, P: 0.25 },
];
const NB = 16;
const TAU_MAX_AXIS = 60;

/** Verzögerungsprofil P(τ) → T_m, S (S. 294) und Intersymbol-Interferenz (S. 292, Übung Bsp. 25). */
export function DelayProfileISI() {
  const [prof, setProf] = useState<P[]>(DEFAULT);
  const [R, setR] = useState(25); // Symbolrate in MHz
  const [seed, setSeed] = useState(11);
  const sel = useRef<number | null>(null);

  const Tm = meanDelay(prof);
  const S = rmsDelaySpread(prof);
  const tMin = Math.min(...prof.map((p) => p.tau));
  const dTauMax = Math.max(...prof.map((p) => p.tau)) - tMin;
  const T = 1e3 / R; // ns

  const bits = useMemo(() => {
    const rng = seededRandom(900 + seed * 6007);
    return Array.from({ length: NB }, () => (rng() < 0.5 ? -1 : 1));
  }, [seed]);

  // RX sum signal: Σ √P_i · x(t − τ_i) (S. 292), time relative to the first path, in units of T
  const sig = useMemo(() => {
    const amps = prof.map((p) => Math.sqrt(p.P));
    const norm = amps.reduce((a, b) => a + b, 0);
    const x = (u: number) => (u < 0 || u >= NB ? 0 : bits[Math.floor(u)]);
    const rx = (u: number) => prof.reduce((acc, p, i) => acc + amps[i] * x(u - (p.tau - tMin) / T), 0) / norm;
    const tx: [number, number][] = [];
    const rxPts: [number, number][] = [];
    const n = 1600;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * NB;
      tx.push([u, 2.7 + 0.9 * x(Math.min(u, NB - 1e-9))]);
      rxPts.push([u, rx(u)]);
    }
    const dec = bits.map((b, k) => {
      const v = rx(k + 0.5);
      return { u: k + 0.5, v, ok: Math.sign(v) === b };
    });
    return { tx, rxPts, dec, errors: dec.filter((d) => !d.ok).length };
  }, [prof, bits, T, tMin]);

  const onDrag = (x: number, y: number, type: "down" | "move" | "up") => {
    if (type === "down") {
      let best = -1;
      let bd = 3;
      prof.forEach((p, i) => {
        const d = Math.abs(p.tau - x);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      sel.current = best >= 0 ? best : null;
    }
    if (type === "up") {
      sel.current = null;
      return;
    }
    const i = sel.current;
    if (i === null) return;
    setProf((ps) => ps.map((p, k) => (k === i ? { tau: clamp(x, 0, TAU_MAX_AXIS), P: clamp(y, 0.03, 1.1) } : p)));
  };

  const isi = strongISI(dTauMax, T);

  return (
    <div className="flex flex-col gap-3">
      <Plot
        height={200}
        ariaLabel="Verzögerungsprofil P(τ) mit mittlerer Verzögerung T_m und Verzögerungsstreuung S; Pfade lassen sich mit der Maus verschieben"
        x={{ domain: [0, TAU_MAX_AXIS], label: "τ in ns" }}
        y={{ domain: [0, 1.25], label: "P(τ)", ticks: [0, 0.5, 1] }}
        hover={false}
        onPointerData={onDrag}
        vlines={[{ at: Tm, color: "var(--c-2)", label: "T_m" }]}
        under={(s) => (
          <rect x={r2(s.sx(Tm - S))} y={0} width={r2(Math.max(1, s.sx(Tm + S) - s.sx(Tm - S)))} height={r2(s.h)} style={{ fill: "var(--c-2)", fillOpacity: 0.12 }} />
        )}
      >
        {(s) => (
          <g pointerEvents="none">
            <Stems s={s} items={prof.map((p) => ({ x: p.tau, y: p.P, color: "var(--c-1)" }))} />
            <text x={r2(s.sx(Tm + S) + 4)} y={r2(s.h - 8)} fontSize={12} style={{ fill: "var(--c-2)" }}>
              T_m ± S
            </text>
          </g>
        )}
      </Plot>
      <p className="-mt-1 text-xs text-fg-3">Pfade anklicken und ziehen: Laufzeit (waagrecht) und Leistung (senkrecht) ändern.</p>

      <Plot
        height={250}
        ariaLabel="Gesendete Bitfolge und empfangenes Summensignal mit Entscheidungen in der Symbolmitte"
        x={{ domain: [0, NB], label: "t / T (ab dem ersten Pfad)" }}
        y={{ domain: [-1.4, 4.1], ticks: [] }}
        hover={false}
        margin={{ left: 18 }}
        series={[
          { points: sig.tx, color: "var(--fg-2)", width: 1.6, label: "TX-Daten" },
          { points: sig.rxPts, color: "var(--c-1)", width: 2, label: "RX-Summensignal" },
        ]}
        hlines={[{ at: 0, color: "var(--fg-3)", dash: "2 3" }]}
        legend={false}
      >
        {(s) => (
          <g>
            <text x={4} y={r2(s.sy(3.75))} fontSize={12} style={{ fill: "var(--fg-2)" }}>
              TX-Daten
            </text>
            <text x={4} y={r2(s.sy(1.2))} fontSize={12} style={{ fill: "var(--c-1)" }}>
              RX-Summensignal
            </text>
            {/* length of Δτ_max relative to the symbol duration */}
            <line x1={r2(s.sx(NB - 0.2 - dTauMax / T))} x2={r2(s.sx(NB - 0.2))} y1={r2(s.sy(1.3))} y2={r2(s.sy(1.3))} style={{ stroke: "var(--c-2)", strokeWidth: 2 }} />
            <text x={r2(s.sx(NB - 0.2))} y={r2(s.sy(1.3) - 5)} textAnchor="end" fontSize={12} style={{ fill: "var(--c-2)" }}>
              Δτ_max
            </text>
            {sig.dec.map((d, i) => (
              <circle key={i} cx={r2(s.sx(d.u))} cy={r2(s.sy(d.v))} r={4} style={{ fill: d.ok ? "var(--c-3)" : "var(--c-8)", stroke: "var(--surface)", strokeWidth: 1.5 }} />
            ))}
          </g>
        )}
      </Plot>
      <Legend
        items={[
          { label: "richtig entschieden (Vorzeichen in Symbolmitte)", color: "var(--c-3)" },
          { label: "Bitfehler", color: "var(--c-8)" },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        <Button active={R === 25} onClick={() => setR(25)}>R = 25 MHz (Bsp. 25.3: T = 2·Δτ_max)</Button>
        <Button active={R === 5} onClick={() => setR(5)}>R = 5 MHz</Button>
        <Button active={R === 100} onClick={() => setR(100)}>R = 100 MHz</Button>
        <Button onClick={() => setSeed((v) => v + 1)}>Neue Bitfolge</Button>
        <Button onClick={() => setProf(DEFAULT)}>Profil zurücksetzen</Button>
      </div>
      <Controls cols={1}>
        <Slider label="Symbolrate R = 1/T" value={R} onChange={setR} min={2} max={200} log format={(v) => fmtSI(v * 1e6, "Bd")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`T_m`}</M>, value: `${fmtFixed(Tm, 1)} ns`, color: "var(--c-2)" },
          { label: <M>{String.raw`S`}</M>, value: `${fmtFixed(S, 1)} ns`, color: "var(--c-2)" },
          { label: <M>{String.raw`\Delta\tau_{\max}`}</M>, value: `${fmtFixed(dTauMax, 1)} ns` },
          { label: <M>{String.raw`T = 1/R`}</M>, value: `${fmt(T, 3)} ns` },
          { label: <M>{String.raw`\Delta\tau_{\max} / T`}</M>, value: fmt(dTauMax / T, 3) },
          { label: <>Bitfehler</>, value: `${sig.errors} von ${NB}` },
        ]}
      />
      <div className="rounded-lg border border-border px-3 py-2 text-sm text-fg">
        {Math.abs(dTauMax / T - 0.5) < 0.01
          ? "Δτ_max = T/2: genau die Grenze aus Übung Bsp. 25.3 – ab hier rechnet man mit starker Intersymbol-Interferenz"
          : isi
            ? "Δτ_max > T/2: starke Intersymbol-Interferenz (Kriterium aus Übung Bsp. 25.3)"
            : "Δτ_max < T/2: die Echos bleiben großteils innerhalb eines Symbols – kaum ISI"}
      </div>
    </div>
  );
}
