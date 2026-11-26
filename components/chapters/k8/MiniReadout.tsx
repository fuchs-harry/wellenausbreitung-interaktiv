"use client";

import { ReactNode } from "react";

/** Zweispaltige Werteliste für schmale Seitenspalten (Readout ist für volle Breite ausgelegt). */
export function MiniReadout({ items }: { items: { label: ReactNode; value: ReactNode; color?: string }[] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-surface-2 px-3 py-2 text-sm">
      {items.map((it, i) => (
        <div key={i} className="contents">
          <dt className="flex items-center gap-1.5 whitespace-nowrap text-fg-2">
            {it.color && <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: it.color }} />}
            {it.label}
          </dt>
          <dd className="text-right font-mono tabular-nums text-fg">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
