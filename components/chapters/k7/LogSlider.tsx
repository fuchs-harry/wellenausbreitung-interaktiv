"use client";

import { ReactNode } from "react";
import { Slider } from "@/components/controls/Controls";

/** log10, auf 6 Nachkommastellen gerundet: identisch auf Server und Client (vermeidet Hydration-Fehler). */
const lg = (v: number) => Math.round(Math.log10(v) * 1e6) / 1e6;

/**
 * Logarithmischer Regler als Hülle um den gemeinsamen Slider im linearen Modus.
 * (Der eingebaute log-Modus schreibt ungerundete Math.log10-Werte in die Attribute; diese
 * unterscheiden sich zwischen Node und Browser in der letzten Stelle.)
 */
export function LogSlider({
  label,
  value,
  onChange,
  min,
  max,
  format,
}: {
  label: ReactNode;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  format: (v: number) => string;
}) {
  const a = lg(min);
  const b = lg(max);
  const step = Math.round(((b - a) / 400) * 1e6) / 1e6;
  return (
    <Slider
      label={label}
      value={Math.min(b, Math.max(a, lg(value)))}
      onChange={(lv) => onChange(Math.min(max, Math.max(min, 10 ** lv)))}
      min={a}
      max={b}
      step={step}
      format={() => format(value)}
    />
  );
}
