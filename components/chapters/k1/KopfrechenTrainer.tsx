"use client";

import { ReactNode, useState } from "react";
import { Button, Segmented } from "@/components/controls/Controls";
import { M } from "@/components/math/Tex";
import { fmt, fmtFixed } from "@/lib/format";
import { DbRuler } from "./DbRuler";
import { dbFromRatio, KOPF_ROWS, ratioFromDb, type Step, stepsLevelDb, stepsRatio } from "./physics";

const MAX_STEPS = 14;
const C3 = "var(--c-8)"; // 3-dB-Schritte (rot wie auf Folie 12)
const C10 = "var(--c-1)"; // 10-dB-Schritte (blau wie auf Folie 12)

const STEP_BTNS: { s: Step; label: string }[] = [
  { s: 3, label: "+3 dB  (×2)" },
  { s: -3, label: "−3 dB  (÷2)" },
  { s: 10, label: "+10 dB  (×10)" },
  { s: -10, label: "−10 dB  (÷10)" },
];

/** Kopfrechenübung (Folien 12–19): Pegel addieren ⇔ Verhältnisse multiplizieren. */
export function KopfrechenTrainer() {
  const [target, setTarget] = useState(7);
  const [steps, setSteps] = useState<Step[]>([]);

  const level = stepsLevelDb(steps); // Folie 12: Pegel werden addiert
  const ratio = stepsRatio(steps); // Folie 12: Verhältnisse multipliziert (3 dB ≙ 2, 10 dB ≙ 10)
  const exact = ratioFromDb(level); // Folie 11: 10^(L/10)
  const trueLevel = dbFromRatio(ratio); // Folie 11: 10 log10 des Kopfrechen-Verhältnisses
  const errPct = (ratio / exact - 1) * 100;

  const cums = steps.reduce<number[]>((acc, s) => [...acc, acc[acc.length - 1] + s], [0]);
  const lo = Math.min(-10, Math.min(...cums, target) - 2);
  const hi = Math.max(20, Math.max(...cums, target) + 2);
  const done = steps.length > 0 && level === target;

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="Zielpegel"
        value={target}
        onChange={(v) => {
          setTarget(v);
          setSteps([]);
        }}
        options={Array.from({ length: 11 }, (_, i) => ({ value: i, label: `${i}` }))}
      />
      <DbRuler lo={lo} hi={hi} steps={steps} target={target} />

      <div className="flex flex-wrap items-center gap-1.5">
        {STEP_BTNS.map((b) => (
          <button
            key={b.s}
            type="button"
            disabled={steps.length >= MAX_STEPS}
            onClick={() => setSteps((st) => [...st, b.s])}
            className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3 font-mono text-sm hover:bg-surface-2 disabled:opacity-40"
            style={{ color: Math.abs(b.s) === 3 ? C3 : C10 }}
          >
            {b.label}
          </button>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-border sm:inline-block" />
        <Button onClick={() => setSteps((st) => st.slice(0, -1))}>Rückgängig</Button>
        <Button onClick={() => setSteps([])}>Neu</Button>
      </div>

      <div className="grid gap-1.5 rounded-lg bg-surface-2 px-3 py-2.5 font-mono text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
        <span className="text-fg-2">Pegel werden addiert:</span>
        <span className="text-fg">{levelChain(steps)}</span>
        <span className="text-fg-2">Verhältnisse multipliziert:</span>
        <span className="text-fg">{ratioChain(steps, ratio)}</span>
        <span className="text-fg-2">exakt:</span>
        <span className="text-fg">
          <M>{String.raw`10^{${level}/10}`}</M> = {fmt(exact, 4)}{" "}
          <span className="text-fg-3">
            (Kopfrechnen {errPct >= 0 ? "+" : "−"}
            {fmtFixed(Math.abs(errPct), 1)} %; 10 log({fmt(ratio, 4)}) = {fmtFixed(trueLevel, 2)} dB)
          </span>
        </span>
      </div>
      <div className={`text-sm ${done ? "font-medium text-fg" : "text-fg-2"}`}>
        {done
          ? `Ziel erreicht: ${target} dB mit ${steps.length} Schritt${steps.length === 1 ? "" : "en"} ≙ Verhältnis ≈ ${fmt(ratio, 4)}.`
          : `Noch ${fmtSigned(target - level)} dB bis zum Ziel – nur Schritte von ±3 dB und ±10 dB sind erlaubt.`}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-sm tabular-nums">
          <thead>
            <tr className="border-b border-border text-left text-fg-2">
              <th className="py-1.5 pr-3 font-medium">Pegel</th>
              <th className="py-1.5 pr-3 font-medium">Weg (Folie 19)</th>
              <th className="py-1.5 pr-3 text-right font-medium">Kopfrechnen</th>
              <th className="py-1.5 pr-3 text-right font-medium">
                exakt <M>{String.raw`10^{L/10}`}</M>
              </th>
              <th className="py-1.5 text-right font-medium">Fehler</th>
            </tr>
          </thead>
          <tbody>
            {KOPF_ROWS.map((row) => {
              const r = stepsRatio(row.steps);
              const ex = ratioFromDb(row.db);
              return (
                <tr
                  key={row.db}
                  onClick={() => {
                    setTarget(row.db);
                    setSteps(row.steps);
                  }}
                  className={`cursor-pointer border-b border-border/60 hover:bg-surface-2 ${row.db === target ? "bg-accent-soft" : ""}`}
                >
                  <td className="py-1.5 pr-3 font-mono">{row.db} dB</td>
                  <td className="py-1.5 pr-3 font-mono text-fg-2">{row.path ? `= ${row.path}` : ""}</td>
                  <td className="py-1.5 pr-3 text-right font-mono">
                    {row.result}
                    {row.alt && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTarget(row.db);
                          setSteps(row.alt!.steps);
                        }}
                        className="ml-2 rounded border border-border px-1.5 text-xs text-fg-2 hover:bg-surface"
                        title="1 dB + 1 dB"
                      >
                        oder ≈ {row.alt.result}
                      </button>
                    )}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono text-fg-2">{fmt(ex, 4)}</td>
                  <td className="py-1.5 text-right font-mono text-fg-3">
                    {row.db === 0 || row.db === 10 ? "0 %" : `${r >= ex ? "+" : "−"}${fmtFixed(Math.abs((r / ex - 1) * 100), 1)} %`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-1 text-xs text-fg-3">Zeile anklicken lädt den Rechenweg der Folie in den Trainer.</div>
      </div>
    </div>
  );
}

function fmtSigned(v: number) {
  return v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0";
}

function levelChain(steps: Step[]): ReactNode {
  if (steps.length === 0) return "0 dB";
  return (
    <>
      {steps.map((s, i) => (
        <span key={i}>
          {i === 0 ? (s < 0 ? "−" : "") : s < 0 ? " − " : " + "}
          <span style={{ color: Math.abs(s) === 3 ? C3 : C10 }}>{Math.abs(s)} dB</span>
        </span>
      ))}
      {` = ${fmtSigned(stepsLevelDb(steps))} dB`}
    </>
  );
}

function ratioChain(steps: Step[], ratio: number): ReactNode {
  if (steps.length === 0) return "1";
  return (
    <>
      {steps.map((s, i) => {
        const f = Math.abs(s) === 3 ? "2" : "10";
        const op = i === 0 ? (s < 0 ? "1/" : "") : s < 0 ? " / " : " · ";
        return (
          <span key={i}>
            {op}
            <span style={{ color: Math.abs(s) === 3 ? C3 : C10 }}>{f}</span>
          </span>
        );
      })}
      {` = ${fmt(ratio, 5)}`}
    </>
  );
}
