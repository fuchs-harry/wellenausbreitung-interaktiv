"use client";

import { Plot, Series } from "@/components/viz/Plot";
import { Controls, Readout, Slider } from "@/components/controls/Controls";
import { fmt } from "@/lib/format";
import { fieldsTE, guidedModes } from "./physics";
import { F_MAX, F_MIN, modeColor, teName, useK8 } from "./state";
import { SlabBackdrop } from "./SlabBackdrop";

const X_MIN = -0.15;
const X_MAX = 3;

/**
 * Abb. 5: Feldbilder E_y(x) der geführten TE-Moden bei der gewählten Frequenz (S. 164).
 * E_y nach S. 160 mit A2 = A1 cos(k_x1 d) (S. 161), normiert auf das Maximum in Raum 1.
 */
export function ModeProfiles() {
  const st = useK8();
  const { g } = st;
  const d = g.d;
  const modes = guidedModes("TE", st.w, g).slice(0, 6);

  const series: Series[] = modes.map((md, i) => ({
    fn: (xd: number) => (xd < 0 ? NaN : fieldsTE(xd * d, md.kx1, md.kx2, d, Math.cos(md.xi)).ey * md.kx1),
    color: modeColor(i + 1),
    label: teName(i + 1),
    width: 2.2,
    samples: 500,
  }));

  return (
    <div className="flex flex-col gap-4">
      {modes.length === 0 ? (
        <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-border px-6 text-center text-sm text-fg-2">
          Bei dieser Frequenz ist V ≤ π/2: keine Lösung mit η &gt; 0, also keine geführte TE-Welle (Abstrahlung). Frequenz erhöhen.
        </div>
      ) : (
        <Plot
          height={280}
          x={{ domain: [X_MIN, X_MAX], label: "x / d" }}
          y={{ domain: [-1.2, 1.3], label: "E_y (normiert)" }}
          series={series}
          legendPosition="below"
          hoverFormatX={(v) => `${fmt(v, 3)} d`}
          under={(s) => <SlabBackdrop s={s} xMin={X_MIN} />}
          ariaLabel="Feldverteilung E_y über x/d der geführten TE-Moden: Sinus in Raum 1, exponentielles Abklingen in Raum 2"
        />
      )}
      <Controls>
        <Slider label="Frequenz f" value={st.fGHz} onChange={st.setFGHz} min={F_MIN} max={F_MAX} step={0.1} format={(v) => `${fmt(v, 3)} GHz`} />
      </Controls>
      {modes.length > 0 && (
        <Readout
          items={modes.slice(0, 4).flatMap((md, i) => [
            { label: `${teName(i + 1)}: k_x1·d`, value: fmt(md.xi, 3), color: modeColor(i + 1) },
            { label: "1/k_x2", value: `${fmt(1e3 / md.kx2, 3)} mm = ${fmt(1 / (md.kx2 * d), 3)} d` },
          ])}
        />
      )}
    </div>
  );
}
