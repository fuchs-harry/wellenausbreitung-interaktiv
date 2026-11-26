"use client";

import { useMemo, useState } from "react";
import { Canvas2D, drawLabel } from "@/components/viz/Canvas2D";
import type { Vec3 } from "@/components/viz/Scene3D";
import { Button, Controls, Legend, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { makeLUT } from "@/lib/theme";
import { Pattern3D, depthLine, sph } from "./Pattern3D";
import { G_ISO_HD, directionalGain, fTiltedDipole, meanEffectiveGain, toDb } from "./physics";

const DEG = Math.PI / 180;

const PRESETS: { label: string; th1: number; th2: number; ph: 180 | 360 }[] = [
  { label: "Übung 19: ϑ = 10…70°, φ = 0…180°", th1: 10, th2: 70, ph: 180 },
  { label: "horizontaler Einfall: ϑ = 80…100°, φ = 0…360°", th1: 80, th2: 100, ph: 360 },
];

/** Mean Effective Gain eines (gekippten) Mobiltelefons, Gl. (11.82), (11.83), Übung 19. */
export function MeanEffectiveGain() {
  const [tilt, setTilt] = useState(0);
  const [th1, setTh1] = useState(10);
  const [th2, setTh2] = useState(70);
  const [phSpan, setPhSpan] = useState<180 | 360>(180);

  const G = (t: number, p: number) => directionalGain(G_ISO_HD, fTiltedDipole(t, p, tilt * DEG)); // Gl. (11.82)
  const meg = useMemo(
    () => meanEffectiveGain((t, p) => directionalGain(G_ISO_HD, fTiltedDipole(t, p, tilt * DEG)), th1 * DEG, th2 * DEG, 0, phSpan * DEG),
    [tilt, th1, th2, phSpan],
  ); // Gl. (11.83) wie Übung 19

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Canvas2D
          height={260}
          ariaLabel="Richtungsabhängiger Gewinn G(ϑ, φ) als Farbkarte über φ und ϑ, mit dem Bereich der einfallenden Wellen"
          draw={(ctx, { w, h, colors }) => {
            const ml = 46, mr = 10, mt = 8, mb = 38;
            const pw = w - ml - mr, ph = h - mt - mb;
            const lut = makeLUT(colors, "sequential");
            const cell = 4;
            for (let y = 0; y < ph; y += cell) {
              const t = ((y + cell / 2) / ph) * Math.PI;
              for (let x = 0; x < pw; x += cell) {
                const p = ((x + cell / 2) / pw) * 2 * Math.PI;
                const k = Math.max(0, Math.min(255, Math.round((G(t, p) / G_ISO_HD) * 255)));
                ctx.fillStyle = `rgb(${lut[3 * k]},${lut[3 * k + 1]},${lut[3 * k + 2]})`;
                ctx.fillRect(ml + x, mt + y, cell + 0.5, cell + 0.5);
              }
            }
            ctx.strokeStyle = colors.axis;
            ctx.strokeRect(ml + 0.5, mt + 0.5, pw - 1, ph - 1);
            // Einfallsbereich
            const X = (pd: number) => ml + (pd / 360) * pw;
            const Y = (td: number) => mt + (td / 180) * ph;
            ctx.strokeStyle = colors.series[3];
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(X(0) + 1.5, Y(th1), X(phSpan) - X(0) - 3, Y(th2) - Y(th1));
            ctx.setLineDash([]);
            drawLabel(ctx, "Einfallsbereich", X(phSpan / 2), Y((th1 + th2) / 2), colors, { align: "center", size: 12 });
            ctx.fillStyle = colors.fg2;
            ctx.font = "12px Geist, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            for (const pd of [0, 90, 180, 270, 360]) ctx.fillText(`${pd}°`, X(pd), mt + ph + 5);
            ctx.fillText("φ (Azimut)", ml + pw / 2, mt + ph + 21);
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            for (const td of [0, 45, 90, 135, 180]) ctx.fillText(`${td}°`, ml - 5, Y(td));
            ctx.save();
            ctx.translate(11, mt + ph / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = "center";
            ctx.fillText("ϑ (von der Vertikalen)", 0, 0);
            ctx.restore();
          }}
        />
        <Pattern3D
          height={260}
          extent={1.4}
          ariaLabel="Gekipptes Richtdiagramm des Telefons und Einfallsbereich auf einer Kugel"
          radius={(t, p) => fTiltedDipole(t, p, tilt * DEG) ** 2}
          extra={(g) => {
            const R = 1.25;
            const col = g.colors.series[3];
            const arc = (pts: Vec3[]) => depthLine(g, pts, col, 2);
            const N = 40;
            const phs = (i: number) => (phSpan * DEG * i) / N;
            arc(Array.from({ length: N + 1 }, (_, i) => sph(R, th1 * DEG, phs(i))));
            arc(Array.from({ length: N + 1 }, (_, i) => sph(R, th2 * DEG, phs(i))));
            if (phSpan < 360) {
              for (const p of [0, phSpan * DEG]) arc(Array.from({ length: N + 1 }, (_, i) => sph(R, (th1 + ((th2 - th1) * i) / N) * DEG, p)));
            }
            const a: Vec3 = [0.75 * Math.sin(tilt * DEG), 0, 0.75 * Math.cos(tilt * DEG)];
            g.line([-a[0], 0, -a[2]], a, { color: g.colors.series[7], width: 4 });
            g.text([a[0] * 1.25, 0, a[2] * 1.25], "Telefonachse", { color: g.colors.fg2, size: 11 });
          }}
        />
      </div>
      <Legend
        items={[
          { label: "Farbe: G(ϑ, φ) linear von 0 (hell) bis G_ISO = 1,5 (dunkel)", color: "var(--div-neg)" },
          { label: "Bereich der einfallenden Wellen", color: "var(--c-4)", dash: true },
        ]}
      />
      <Controls cols={2}>
        <Slider label="Neigung des Telefons gegen die Vertikale" value={tilt} onChange={setTilt} min={0} max={90} step={1} format={(v) => `${fmt(v, 3)}°`} />
        <Segmented
          label="Azimutbereich"
          value={phSpan}
          onChange={setPhSpan}
          options={[
            { value: 180, label: "0…180° (Kopf schattet ab)" },
            { value: 360, label: "0…360°" },
          ]}
        />
        <Slider label={<>Einfall ab <M>{String.raw`\vartheta_1`}</M></>} value={th1} onChange={(v) => setTh1(Math.min(v, th2 - 5))} min={0} max={175} step={1} format={(v) => `${fmt(v, 3)}°`} />
        <Slider label={<>bis <M>{String.raw`\vartheta_2`}</M></>} value={th2} onChange={(v) => setTh2(Math.max(v, th1 + 5))} min={5} max={180} step={1} format={(v) => `${fmt(v, 3)}°`} />
      </Controls>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((q) => (
          <Button
            key={q.label}
            active={q.th1 === th1 && q.th2 === th2 && q.ph === phSpan}
            onClick={() => {
              setTh1(q.th1);
              setTh2(q.th2);
              setPhSpan(q.ph);
            }}
          >
            {q.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`G_{ISO}`}</M>, value: `${fmt(G_ISO_HD, 3)} ≙ ${fmtFixed(toDb(G_ISO_HD), 2)} dBi` },
          { label: "MEG", value: `${fmtFixed(meg, 3)} ≙ ${fmtFixed(toDb(meg), 2)} dBi` },
          { label: "Einbuße gegenüber G_ISO", value: `${fmtFixed(toDb(G_ISO_HD) - toDb(meg), 2)} dB` },
          { label: "Übung 19 (0°, 10…70°, 0…180°)", value: "0,48" },
        ]}
      />
    </div>
  );
}
