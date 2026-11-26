"use client";

import { useState } from "react";
import { Plot } from "@/components/viz/Plot";
import { Button, Controls, Readout, Segmented, Slider } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtSI } from "@/lib/format";
import { distanceForPhaseError, lambdaOf, phaseError117, phaseErrorExact, phaseErrorMax, rayleighDistance } from "./physics";

const DEG = 180 / Math.PI;

const PRESETS = [
  // Übung 18: 16×16 Patches, Diagonale √2·(15+16)·λ/2 bei 5,2 GHz
  { label: "Übung 18: Patch-Array 16×16, 5,2 GHz", D: Math.SQRT2 * 31 * (lambdaOf(5.2e9) / 2), f: 5.2e9 },
  // Fragenkatalog BSP 31: Sektorantenne 1,5 m × 30 cm, 1,8 GHz → Diagonale
  { label: "BSP 31: Sektorantenne 1,5 m × 0,3 m, 1,8 GHz", D: Math.hypot(1.5, 0.3), f: 1.8e9 },
];

/** Phasenfehler der Fernfeldnäherung über der Apertur und über dem Abstand – Gl. (11.4)–(11.10). */
export function RayleighPhase() {
  const [D, setD] = useState(PRESETS[0].D);
  const [f, setF] = useState(5.2e9);
  const [r, setR] = useState(30);
  const [psiDeg, setPsiDeg] = useState(90);
  const [tol, setTol] = useState<"90" | "10">("90");

  const lam = lambdaOf(f);
  const psi = psiDeg / DEG;
  const rR = rayleighDistance(D, lam); // Gl. (11.10)
  const tolRad = tol === "90" ? Math.PI / 2 : 10 / DEG;
  const rTol = distanceForPhaseError(D, lam, tolRad); // Gl. (11.8) nach r
  const edgeExact = phaseErrorExact(r, D, psi, lam) * DEG;
  const edgeMax = phaseErrorMax(r, D, lam) * DEG;
  const far = edgeExact <= tolRad * DEG;

  const yDomA: [number, number] = [0, niceCeil(Math.max(tolRad * DEG, edgeExact) * 1.25)];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 [&>*]:min-w-0 gap-4 sm:grid-cols-2">
        <Plot
          height={260}
          ariaLabel="Phasenfehler über der Position r' auf der Apertur für den gewählten Abstand r"
          x={{ domain: [0, 1], label: "r′ / D (Ort auf der Apertur)" }}
          y={{ domain: yDomA, label: "Δα in °" }}
          legendPosition="top-left"
          series={[
            { fn: (u) => phaseErrorExact(r, u * D, psi, lam) * DEG, color: "var(--c-1)", label: "exakt (11.6)" },
            { fn: (u) => phaseError117(r, u * D, psi, lam) * DEG, color: "var(--c-2)", dash: "6 4", label: "Näherung (11.7)" },
          ]}
          hlines={[{ at: tolRad * DEG, color: "var(--c-8)", label: tol === "90" ? "π/2 (λ/4)" : "10°" }]}
          hoverFormatX={(v) => fmt(v, 3)}
          hoverFormatY={(v) => `${fmt(v, 3)}°`}
        />
        <Plot
          height={260}
          ariaLabel="Maximaler Phasenfehler am Rand der Apertur über dem Abstand r, logarithmisch"
          x={{ domain: [rR / 100, rR * 100], label: "Abstand r", log: true, tickFormat: (v) => fmtSI(v, "m", 2) }}
          y={{ domain: [0.1, 1e4], label: "Δα (r′ = D) in °", log: true, tickFormat: (v) => fmt(v, 3) }}
          legendPosition="bottom-left"
          series={[
            { fn: (x) => phaseErrorExact(x, D, psi, lam) * DEG, color: "var(--c-1)", label: "exakt (11.6)" },
            { fn: (x) => phaseErrorMax(x, D, lam) * DEG, color: "var(--c-3)", dash: "6 4", label: "π D²/(λ r) (11.8)" },
          ]}
          hlines={[{ at: tolRad * DEG, color: "var(--c-8)" }]}
          vlines={[
            { at: rR, color: "var(--fg-2)", label: "Rayleighdistanz" },
            ...(tol === "10" ? [{ at: rTol, color: "var(--c-8)", label: "r(10°)" }] : []),
          ]}
          markers={[{ x: r, y: Math.max(0.1, edgeExact), color: "var(--c-1)" }]}
          hoverFormatX={(v) => fmtSI(v, "m")}
          hoverFormatY={(v) => `${fmt(v, 3)}°`}
        />
      </div>
      <Controls cols={2}>
        <Slider label="Abstand r" value={r} onChange={setR} min={0.05} max={1e5} log format={(v) => fmtSI(v, "m")} />
        <Slider label="größte Querabmessung D" value={D} onChange={setD} min={0.05} max={10} log format={(v) => fmtSI(v, "m")} />
        <Slider label="Frequenz f" value={f} onChange={setF} min={1e8} max={3e10} log format={(v) => fmtSI(v, "Hz")} />
        <Slider label={<>Winkel <M>{String.raw`\psi`}</M> zwischen r′ und r</>} value={psiDeg} onChange={setPsiDeg} min={10} max={90} step={1} format={(v) => `${fmt(v, 3)}°`} />
      </Controls>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          value={tol}
          onChange={setTol}
          options={[
            { value: "90", label: "Toleranz π/2 (Rayleigh)" },
            { value: "10", label: "Toleranz 10° (Übung 18)" },
          ]}
        />
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            onClick={() => {
              setD(p.D);
              setF(p.f);
              setPsiDeg(90);
              setR(rayleighDistance(p.D, lambdaOf(p.f)) * 0.5);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <Readout
        items={[
          { label: <M>{String.raw`\lambda`}</M>, value: fmtSI(lam, "m") },
          { label: <M>{String.raw`r_R = 2D^2/\lambda\ (+\lambda)`}</M>, value: `${fmtSI(rR, "m")} (${fmtSI(rR + lam, "m")})` },
          { label: "Δα am Rand (exakt)", value: `${fmt(edgeExact, 3)}°` },
          { label: <M>{String.raw`\Delta\alpha_{max} = \pi D^2/(\lambda r)`}</M>, value: `${fmt(edgeMax, 3)}°` },
          { label: tol === "90" ? "Grenze π/2 bei" : "Grenze 10° bei", value: fmtSI(rTol, "m") },
          { label: "Aufpunkt liegt", value: far ? "im Fernfeld ✓" : "noch zu nah" },
        ]}
      />
    </div>
  );
}

/** nächster „runder“ Achsenwert ≥ v */
function niceCeil(v: number) {
  const e = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= v) return m * e;
  return 10 * e;
}
