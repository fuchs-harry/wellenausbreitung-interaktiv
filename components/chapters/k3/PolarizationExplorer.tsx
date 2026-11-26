"use client";

import { useRef, useState } from "react";
import { View3D } from "@/components/viz/Scene3D";
import { useAnimationTime } from "@/components/viz/hooks";
import { Button, Controls, PlayButton, Readout, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { deg2rad, rad2deg } from "@/lib/math";
import { fmt, fmtDb, fmtDeg } from "@/lib/format";
import { ellipseGeometry, ellipticityDb } from "./physics";
import { PolEllipse2D } from "./PolEllipse2D";
import { PolHelix3D } from "./PolHelix3D";

const OBLIQUE: View3D = { azimuth: Math.PI / 2 - 0.95, elevation: 0.32 };
const ALONG_Z: View3D = { azimuth: Math.PI / 2, elevation: 0 };

const PRESETS = [
  { id: "lin", label: "linear (ψ = 0)", E1: 1, E2: 0.6, psi: 0 },
  { id: "rz", label: "rechtszirkular (ψ = −90°)", E1: 1, E2: 1, psi: -90 },
  { id: "lz", label: "linkszirkular (ψ = +90°)", E1: 1, E2: 1, psi: 90 },
  { id: "ell", label: "elliptisch", E1: 1, E2: 0.55, psi: -50 },
] as const;

/** S. 28–31: e_x = E1 cos(ωt − kz), e_y = E2 cos(ωt − kz + ψ); Elliptizität, Neigungswinkel, Händigkeit. */
export function PolarizationExplorer() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [E1, setE1] = useState(1);
  const [E2, setE2] = useState(1);
  const [psiDeg, setPsiDeg] = useState(-90);
  const [view, setView] = useState<{ v: View3D; key: number }>({ v: OBLIQUE, key: 0 });
  const { t, reset } = useAnimationTime({ playing, speed: 1, ref });

  const psi = deg2rad(psiDeg);
  const wt = Math.PI * t; // one period per 2 s
  const geo = ellipseGeometry(E1, E2, psi);
  const circular = geo.a > 0 && Math.abs(geo.a - geo.b) < 1e-3 * geo.a;
  const sense =
    geo.sense === 0 ? "– (linear)" : geo.sense === 1 ? "rechts: Uhrzeigersinn" : "links: Gegenuhrzeigersinn";
  const screw = geo.sense === 0 ? "– (ebene Kurve)" : geo.sense === 1 ? "Linksschraube" : "Rechtsschraube";
  const kind = geo.sense === 0 ? "linear" : circular ? "zirkular" : "elliptisch";
  const active = PRESETS.find((p) => p.E1 === E1 && p.E2 === E2 && p.psi === psiDeg)?.id;

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p.id}
            active={active === p.id}
            onClick={() => {
              setE1(p.E1);
              setE2(p.E2);
              setPsiDeg(p.psi);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border">
          <PolEllipse2D E1={E1} E2={E2} psi={psi} wt={wt} geo={geo} />
        </div>
        <div className="relative rounded-lg border border-border">
          <PolHelix3D key={view.key} E1={E1} E2={E2} psi={psi} wt={wt} view={view.v} />
          <div className="absolute right-2 top-2 flex gap-1.5">
            <Button onClick={() => setView((s) => ({ v: ALONG_Z, key: s.key + 1 }))}>Blick entlang +z</Button>
            <Button onClick={() => setView((s) => ({ v: OBLIQUE, key: s.key + 1 }))}>schräg</Button>
          </div>
        </div>
      </div>
      <Controls cols={3}>
        <Slider label={<M>{String.raw`E_1`}</M>} value={E1} onChange={setE1} min={0} max={1} step={0.05} unit="V/m" />
        <Slider label={<M>{String.raw`E_2`}</M>} value={E2} onChange={setE2} min={0} max={1} step={0.05} unit="V/m" />
        <Slider
          label={<>Phasendifferenz <M>{String.raw`\psi`}</M></>}
          value={psiDeg}
          onChange={setPsiDeg}
          min={-180}
          max={180}
          step={5}
          format={(v) => fmtDeg(v, 0)}
        />
      </Controls>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={reset} />
        <Readout
          items={[
            { label: "Polarisation", value: kind },
            { label: <>Elliptizität <M>{String.raw`a/b`}</M></>, value: geo.b > 0 ? fmt(geo.a / geo.b, 3) : "∞" },
            { label: <M>{String.raw`20\log(a/b)`}</M>, value: isFinite(ellipticityDb(geo.a, geo.b)) ? fmtDb(ellipticityDb(geo.a, geo.b)) : "∞" },
            { label: <>Neigungswinkel <M>{String.raw`\theta`}</M></>, value: circular ? "– (Kreis)" : fmtDeg(rad2deg(geo.theta), 1) },
            { label: "Drehsinn bei festem Ort", value: sense },
            { label: "Raumkurve bei fester Zeit", value: screw },
          ]}
        />
      </div>
    </div>
  );
}
