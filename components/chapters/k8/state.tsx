"use client";

/**
 * Gemeinsamer Zustand aller Abbildungen von Kapitel 8: ein und derselbe Wellenleiter
 * (d, εr1, εr2), eine Frequenz f, ein ausgewählter Modus. Standardwerte aus dem
 * Prüfungsbeispiel „Dielektrischer Wellenleiter“ (d = 1 cm, εr = 2,26 auf idealem Leiter, Luft darüber).
 */

import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { Guide } from "./physics";

export const F_MIN = 1; // GHz
export const F_MAX = 50; // GHz

type K8State = {
  fGHz: number;
  setFGHz: (v: number) => void;
  dmm: number;
  setDmm: (v: number) => void;
  er1: number;
  setEr1: (v: number) => void;
  er2: number;
  setEr2: (v: number) => void;
  mode: number;
  setMode: (m: number) => void;
  showTM: boolean;
  setShowTM: (v: boolean) => void;
  /** Wellenleiter in SI-Einheiten */
  g: Guide;
  /** Kreisfrequenz ω = 2πf in 1/s */
  w: number;
  /** Frequenz in Hz */
  f: number;
};

const Ctx = createContext<K8State | null>(null);

export function K8Provider({ children }: { children: ReactNode }) {
  const [fGHz, setF] = useState(22);
  const [dmm, setDmm] = useState(10);
  const [er1, setEr1] = useState(2.26);
  const [er2Raw, setEr2] = useState(1);
  const [mode, setMode] = useState(1);
  const [showTM, setShowTM] = useState(false);
  // ε1 > ε2 muss gelten (S. 159) — abgeleitet statt per Effekt korrigiert
  const er2 = Math.min(er2Raw, er1 - 0.05);
  const value = useMemo<K8State>(() => {
    const g: Guide = { d: dmm * 1e-3, er1, er2 };
    const f = fGHz * 1e9;
    return {
      fGHz,
      setFGHz: (v: number) => setF(Math.min(F_MAX, Math.max(F_MIN, v))),
      dmm,
      setDmm,
      er1,
      setEr1,
      er2,
      setEr2,
      mode,
      setMode,
      showTM,
      setShowTM,
      g,
      w: 2 * Math.PI * f,
      f,
    };
  }, [fGHz, dmm, er1, er2, mode, showTM]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useK8(): K8State {
  const v = useContext(Ctx);
  if (!v) throw new Error("useK8 muss innerhalb von <K8Provider> verwendet werden");
  return v;
}

/** Farbe des Modus m (konsistent in allen Abbildungen): --c-1 … --c-8, danach grau */
export const modeColor = (m: number) => (m >= 1 && m <= 8 ? `var(--c-${m})` : "var(--fg-3)");

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n: number) =>
  String(n)
    .split("")
    .map((ch) => SUB[Number(ch)] ?? ch)
    .join("");
/** Bezeichnung wie auf S. 164: TE₁₀, TE₂₀, … */
export const teName = (m: number) => `TE${sub(m)}${sub(0)}`;

/** π-Vielfache als Achsenbeschriftung: π/2, π, 3π/2, 2π … */
export function piLabel(v: number) {
  const k = Math.round(v / (Math.PI / 2));
  if (k === 0) return "0";
  if (k % 2 === 0) return k === 2 ? "π" : `${k / 2}π`;
  return k === 1 ? "π/2" : `${k}π/2`;
}

/** Runden von selbst berechneten SVG-Koordinaten */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Text mit Halo (lesbar über Kurven) */
export const halo = { paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 3, strokeLinejoin: "round" } as const;
