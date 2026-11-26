"use client";

import { useMemo, useRef, useState } from "react";
import { FieldMap } from "@/components/viz/FieldMap";
import { Plot } from "@/components/viz/Plot";
import { drawArrow, drawLabel } from "@/components/viz/Canvas2D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, PlayButton, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { db20, deg2rad, TAU } from "@/lib/math";
import { fadingSpacing, maxFadingRate, notchDepth, twoWaveField, wavelength } from "./physics";

const F = 900e6; // Übung Bsp. 24
const LAMBDA = wavelength(F);
const K = TAU / LAMBDA;
const LX = 3;
const LY = 1.6;

/** Welle 1 + Welle 2 (13.8): Interferenzmuster im Raum und Schwund entlang einer Fahrstrecke (Übung Bsp. 24). */
export function TwoWaveInterference() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"amp" | "inst">("amp");
  const [phiDeg, setPhiDeg] = useState(45);
  const [dDb, setDDb] = useState(2);
  const [betaDeg, setBetaDeg] = useState(90);
  const [vKmh, setVKmh] = useState(60);
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const phi = deg2rad(phiDeg);
  const E1 = 1;
  const E2 = 10 ** (-dDb / 20);
  const a1 = -phi / 2;
  const a2 = phi / 2;
  const Emax = E1 + E2;
  const field = (x: number, y: number) => twoWaveField(E1, a1, E2, a2, K, x, y);

  // path of the car: straight line through the centre, direction β against the bisector (x axis)
  const beta = deg2rad(betaDeg);
  const ux = Math.cos(beta);
  const uy = Math.sin(beta);
  const s0 = Math.min(Math.abs(ux) > 1e-9 ? LX / 2 / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-9 ? LY / 2 / Math.abs(uy) : Infinity) * 0.97;
  const L = 2 * s0;
  const px0 = LX / 2 - s0 * ux;
  const py0 = LY / 2 - s0 * uy;
  const sCar = (t * 0.22) % L;
  const carX = px0 + sCar * ux;
  const carY = py0 + sCar * uy;
  const wt = TAU * 0.6 * t;

  const magDb = (s: number) => {
    const e = field(px0 + s * ux, py0 + s * uy);
    return db20(Math.hypot(e.re, e.im) / Emax);
  };

  // fading rate in driving direction: count the minima of |E| (Gl. 13.8) along 60 m of road
  const v = vKmh / 3.6;
  const rate = useMemo(() => {
    const len = 60;
    const n = 15000;
    let prev2 = NaN;
    let prev1 = NaN;
    let count = 0;
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1)) * len;
      const e = twoWaveField(E1, a1, E2, a2, K, s * ux, s * uy);
      const m = Math.hypot(e.re, e.im);
      if (prev2 - prev1 > 1e-9 && m - prev1 > 1e-9) count++;
      prev2 = prev1;
      prev1 = m;
    }
    return (count / len) * v;
  }, [E2, a1, a2, ux, uy, v]);

  const lamS = fadingSpacing(LAMBDA, phi);
  const depth = db20(notchDepth(E1, E2));

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "amp", label: "Amplitude |E|" },
          { value: "inst", label: <>Momentanwert <M>{String.raw`\Re\{\tilde E\, e^{j\omega t}\}`}</M></> },
        ]}
      />
      <FieldMap
        height={240}
        xDomain={[0, LX]}
        yDomain={[0, LY]}
        xLabel="x in m"
        yLabel="y in m"
        colormap={mode === "inst" ? "diverging" : "sequential"}
        range={mode === "inst" ? [-Emax, Emax] : [0, Emax]}
        colorbarLabel=""
        ariaLabel="Überlagerung zweier ebener Wellen bei 900 MHz: Feldverteilung in der Ebene mit Fahrstrecke eines Autos"
        value={(x, y) => {
          const e = field(x, y);
          return mode === "inst" ? e.re * Math.cos(wt) - e.im * Math.sin(wt) : Math.hypot(e.re, e.im);
        }}
        overlay={(ctx, s) => {
          const c = s.colors;
          // wave directions
          const bx = 0.35;
          const by = LY / 2;
          const len = 0.42;
          drawArrow(ctx, s.sx(bx), s.sy(by), s.sx(bx + len * Math.cos(a1)), s.sy(by + len * Math.sin(a1)), c.fg, 2.2);
          drawArrow(ctx, s.sx(bx), s.sy(by), s.sx(bx + len * Math.cos(a2)), s.sy(by + len * Math.sin(a2)), c.fg, 2.2);
          drawLabel(ctx, "k₁", s.sx(bx + len * Math.cos(a1)) + 4, s.sy(by + len * Math.sin(a1)) + 8, c, { size: 13, bold: true });
          drawLabel(ctx, "k₂", s.sx(bx + len * Math.cos(a2)) + 4, s.sy(by + len * Math.sin(a2)) - 8, c, { size: 13, bold: true });
          // road
          ctx.strokeStyle = c.fg;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(s.sx(px0), s.sy(py0));
          ctx.lineTo(s.sx(px0 + L * ux), s.sy(py0 + L * uy));
          ctx.stroke();
          ctx.setLineDash([]);
          // car
          ctx.fillStyle = c.series[3];
          ctx.strokeStyle = c.surface;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(s.sx(carX), s.sy(carY), 7, 0, TAU);
          ctx.fill();
          ctx.stroke();
          drawArrow(ctx, s.sx(carX), s.sy(carY), s.sx(carX + 0.22 * ux), s.sy(carY + 0.22 * uy), c.series[3], 2.5);
        }}
      />
      <Plot
        height={190}
        ariaLabel="Feldstärke entlang der Fahrstrecke in dB"
        x={{ domain: [0, L], label: "Weg s entlang der Fahrstrecke in m" }}
        y={{ domain: [-40, 2], label: "|E|/(E₁+E₂) in dB", ticks: [-40, -30, -20, -10, 0] }}
        series={[{ fn: magDb, color: "var(--c-4)", label: "|E| entlang der Strecke", samples: 800 }]}
        hlines={[{ at: depth, color: "var(--fg-3)", label: `Lochtiefe ${fmtFixed(depth, 1)} dB` }]}
        markers={[{ x: sCar, y: magDb(sCar), color: "var(--c-4)" }]}
        hoverFormatX={(x) => `${fmt(x, 3)} m`}
        hoverFormatY={(y) => `${fmtFixed(y, 1)} dB`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Button
          active={phiDeg === 45 && dDb === 2 && betaDeg === 90 && vKmh === 60}
          onClick={() => {
            setPhiDeg(45);
            setDDb(2);
            setBetaDeg(90);
            setVKmh(60);
          }}
        >
          Übung Bsp. 24
        </Button>
      </div>
      <Controls>
        <Slider label={<>Winkel <M>{String.raw`\varphi`}</M> zwischen den Wellen</>} value={phiDeg} onChange={setPhiDeg} min={5} max={180} step={1} format={(x) => `${fmtFixed(x, 0)}°`} />
        <Slider label="Pegelunterschied der Wellen" value={dDb} onChange={setDDb} min={0} max={20} step={0.5} format={(x) => `${fmtFixed(x, 1)} dB`} />
        <Slider label={<>Fahrtrichtung <M>{String.raw`\beta`}</M> (gegen die Winkelhalbierende)</>} value={betaDeg} onChange={setBetaDeg} min={0} max={180} step={1} format={(x) => `${fmtFixed(x, 0)}°`} />
        <Slider label="Geschwindigkeit v" value={vKmh} onChange={setVKmh} min={5} max={150} step={1} format={(x) => `${fmtFixed(x, 0)} km/h`} />
      </Controls>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda = c/f`}</M>, value: `${fmtFixed(LAMBDA, 3)} m` },
          { label: <M>{String.raw`\lambda_S = \frac{\lambda}{2\sin(\varphi/2)}`}</M>, value: `${fmtFixed(lamS, 3)} m` },
          { label: <>max. Schwundrate <M>{String.raw`v/\lambda_S`}</M></>, value: `${fmtFixed(maxFadingRate(v, lamS), 1)} 1/s` },
          { label: <>Schwundrate in Fahrtrichtung</>, value: `${fmtFixed(rate, 1)} 1/s`, color: "var(--c-4)" },
          { label: <>Lochtiefe <M>{String.raw`\frac{E_1-E_2}{E_1+E_2}`}</M></>, value: isFinite(depth) ? `${fmtFixed(depth, 1)} dB` : "−∞ dB" },
        ]}
      />
    </div>
  );
}
