"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed, fmtSI } from "@/lib/format";
import { db20, seededRandom, TAU } from "@/lib/math";
import { expj } from "@/lib/complex";
import { bandwidthDelayProduct, multipathH, notchSpacing, Tap } from "./physics";
import { r2, Stems } from "./util";

const W = 100; // MHz half width of the frequency window (relative to the carrier)

const CHANNELS = {
  two: { label: "2 Pfade (Übung Bsp. 25)", tau: [17, 37], P: [1, 0.64] },
  multi: { label: "6 Pfade (Δτ_max = 80 ns)", tau: [10, 18, 30, 44, 62, 90], P: [1, 0.7, 0.5, 0.35, 0.2, 0.1] },
} as const;
type ChannelKey = keyof typeof CHANNELS;

/** Kanal-Übertragungsfunktion |H_K(f)| (13.3 mit K Pfaden) im Vergleich zur Systembandbreite B_S, Kriterium (12.23). */
export function BandwidthClass() {
  const [ch, setCh] = useState<ChannelKey>("two");
  const [Bs, setBs] = useState(10); // MHz
  const [seed, setSeed] = useState(1);

  const taps: Tap[] = useMemo(() => {
    const rng = seededRandom(77 + seed * 31337);
    const c = CHANNELS[ch];
    // amplitude √P_i (p = |h|², S. 293) with a random phase per path
    return c.tau.map((t, i) => {
      const e = expj(i === 0 ? 0 : TAU * rng());
      const a = Math.sqrt(c.P[i]);
      return { tau: t * 1e-9, amp: { re: e.re * a, im: e.im * a } };
    });
  }, [ch, seed]);

  const c = CHANNELS[ch];
  const dTauMax = (Math.max(...c.tau) - Math.min(...c.tau)) * 1e-9;
  const product = bandwidthDelayProduct(Bs * 1e6, dTauMax);

  const curve = useMemo(() => {
    const n = 1600;
    const raw: [number, number][] = [];
    let mx = 0;
    for (let i = 0; i < n; i++) {
      const f = -W + (2 * W * i) / (n - 1);
      const h = multipathH(taps, f * 1e6);
      const a = Math.hypot(h.re, h.im);
      mx = Math.max(mx, a);
      raw.push([f, a]);
    }
    return { pts: raw.map(([f, a]) => [f, db20(a / mx)] as [number, number]), mx };
  }, [taps]);

  // level variation inside the system band
  const inBand = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i <= 400; i++) {
      const f = -Bs / 2 + (Bs * i) / 400;
      const h = multipathH(taps, f * 1e6);
      const v = db20(Math.hypot(h.re, h.im) / curve.mx);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    return hi - lo;
  }, [taps, Bs, curve.mx]);

  const verdict =
    product < 0.1
      ? "B_S·Δτ_max ≪ 1 → schmalbandig: das ganze Band schwindet gemeinsam"
      : product >= 1
        ? "B_S·Δτ_max ≥ 1 → breitbandig: Schwundlöcher im Band, frequenzselektiver Schwund"
        : "B_S·Δτ_max nicht mehr ≪ 1 → das Band wird bereits merklich frequenzselektiv";

  return (
    <div className="flex flex-col gap-3">
      <Segmented
        value={ch}
        onChange={setCh}
        options={(Object.keys(CHANNELS) as ChannelKey[]).map((k) => ({ value: k, label: CHANNELS[k].label }))}
      />
      <Plot
        height={150}
        ariaLabel="Kanal-Impulsantwort: Pfade mit verschiedenen Laufzeiten"
        x={{ domain: [0, 100], label: "τ in ns" }}
        y={{ domain: [0, 1.4], label: "|hₖ(τ)|", ticks: [0, 0.5, 1] }}
        hover={false}
      >
        {(s) => (
          <g>
            <Stems s={s} items={taps.map((t) => ({ x: t.tau * 1e9, y: Math.hypot(t.amp.re, t.amp.im), color: "var(--c-1)" }))} />
            <line x1={r2(s.sx(Math.min(...c.tau)))} x2={r2(s.sx(Math.max(...c.tau)))} y1={r2(s.sy(1.25))} y2={r2(s.sy(1.25))} style={{ stroke: "var(--fg)", strokeWidth: 1.2 }} />
            <text x={r2(s.sx((Math.min(...c.tau) + Math.max(...c.tau)) / 2))} y={r2(s.sy(1.25) - 4)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
              Δτ_max
            </text>
          </g>
        )}
      </Plot>
      <Plot
        height={240}
        ariaLabel="Betrag der Kanal-Übertragungsfunktion in dB über der Frequenz mit markierter Systembandbreite"
        x={{ domain: [-W, W], label: "f − f₀ in MHz" }}
        y={{ domain: [-35, 3], label: "|Hₖ(f)| in dB", ticks: [-30, -20, -10, 0] }}
        series={[{ points: curve.pts, color: "var(--c-1)", label: "|Hₖ(f)|" }]}
        under={(s) => {
          const x0 = r2(s.sx(Math.max(-W, -Bs / 2)));
          const x1 = r2(s.sx(Math.min(W, Bs / 2)));
          return (
            <g>
              <rect x={x0} y={0} width={r2(Math.max(1, x1 - x0))} height={r2(s.h)} style={{ fill: "var(--c-4)", fillOpacity: 0.16 }} />
              <line x1={x0} x2={x0} y1={0} y2={r2(s.h)} style={{ stroke: "var(--c-4)", strokeWidth: 1.2 }} />
              <line x1={x1} x2={x1} y1={0} y2={r2(s.h)} style={{ stroke: "var(--c-4)", strokeWidth: 1.2 }} />
            </g>
          );
        }}
        hoverFormatX={(x) => `${fmt(x, 3)} MHz`}
        hoverFormatY={(y) => `${fmtFixed(y, 1)} dB`}
      >
        {(s) => (
          <text x={r2(s.sx(0))} y={r2(s.h - 6)} textAnchor="middle" fontSize={12} style={{ fill: "var(--fg)" }}>
            B_S
          </text>
        )}
      </Plot>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setSeed((s) => s + 1)}>Neue Pfadphasen</Button>
        <Button active={Bs === 10} onClick={() => setBs(10)}>B_S = 10 MHz (Bsp. 25.4)</Button>
        <Button active={Bs === 0.2} onClick={() => setBs(0.2)}>B_S = 200 kHz (Bsp. 25.6)</Button>
      </div>
      <Controls cols={1}>
        <Slider label={<>Systembandbreite <M>{String.raw`B_S`}</M></>} value={Bs} onChange={setBs} min={0.1} max={200} log format={(v) => fmtSI(v * 1e6, "Hz")} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\Delta\tau_{\max}`}</M>, value: `${fmt(dTauMax * 1e9, 3)} ns` },
          { label: <>Lochabstand <M>{String.raw`1/\Delta\tau_{\max}`}</M></>, value: fmtSI(notchSpacing(dTauMax), "Hz") },
          { label: <M>{String.raw`B_S\cdot\Delta\tau_{\max}`}</M>, value: fmt(product, 3), color: "var(--c-4)" },
          { label: <>Pegelschwankung im Band</>, value: `${fmtFixed(inBand, 1)} dB` },
        ]}
      />
      <div className="rounded-lg border border-border px-3 py-2 text-sm text-fg">{verdict}</div>
    </div>
  );
}
