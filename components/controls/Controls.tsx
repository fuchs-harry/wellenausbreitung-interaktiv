"use client";

import { ReactNode, useId } from "react";
import { fmt } from "@/lib/format";

/* ------------------------------------------------------------ Slider */

/**
 * Labelled range slider.
 *   <Slider label={<M>{String.raw`\varepsilon_r`}</M>} value={er} onChange={setEr} min={1} max={10} step={0.1} />
 *   <Slider label="f" value={f} onChange={setF} min={1e6} max={1e10} log unit="Hz" format={(v) => fmtSI(v, "Hz")} />
 */
export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit,
  format,
  log = false,
  hint,
}: {
  label: ReactNode;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  format?: (v: number) => string;
  /** logarithmic slider travel (min must be > 0) */
  log?: boolean;
  hint?: ReactNode;
}) {
  const id = useId();
  // rounded so server (Node) and browser produce identical attribute strings (hydration)
  const toPos = (v: number) => (log ? Math.round(Math.log10(v) * 1e6) / 1e6 : v);
  const fromPos = (p: number) => (log ? 10 ** p : p);
  const pmin = toPos(min);
  const pmax = toPos(max);
  const pstep = log ? Math.round(((pmax - pmin) / 400) * 1e6) / 1e6 : (step ?? (max - min) / 200);
  const shown = format ? format(value) : `${fmt(value, 3)}${unit ? ` ${unit}` : ""}`;
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="text-fg-2">
          {label}
        </label>
        <span className="font-mono text-[13px] tabular-nums text-fg">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        className="wa-range"
        min={pmin}
        max={pmax}
        step={pstep}
        value={toPos(value)}
        onChange={(e) => {
          let v = fromPos(parseFloat(e.target.value));
          if (!log && step) v = Math.round(v / step) * step;
          onChange(Math.min(max, Math.max(min, v)));
        }}
      />
      {hint && <div className="text-xs text-fg-3">{hint}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ Segmented */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-sm text-fg-2">{label}</span>}
      <div role="radiogroup" className="inline-flex w-fit flex-wrap rounded-lg border border-border bg-surface-2 p-0.5">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`rounded-md px-3 py-1 text-sm transition-colors ${
                active ? "bg-surface text-fg shadow-sm" : "text-fg-2 hover:text-fg"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Toggle */

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
}) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-fg-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-border"}`}
      >
        <span
          className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-surface shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </button>
      <span>{label}</span>
    </label>
  );
}

/* ------------------------------------------------------------ Buttons */

export function PlayButton({
  playing,
  onToggle,
  onReset,
}: {
  playing: boolean;
  onToggle: () => void;
  onReset?: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-sm text-fg hover:bg-surface-2"
        aria-label={playing ? "Animation anhalten" : "Animation starten"}
      >
        {playing ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
            <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <path d="M3 1.5 L10.5 6 L3 10.5 Z" fill="currentColor" />
          </svg>
        )}
        {playing ? "Pause" : "Abspielen"}
      </button>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3 text-sm text-fg-2 hover:bg-surface-2 hover:text-fg"
        >
          Zurücksetzen
        </button>
      )}
    </div>
  );
}

export function Button({
  children,
  onClick,
  active = false,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center rounded-md border px-3 text-sm transition-colors ${
        active ? "border-accent bg-accent-soft text-fg" : "border-border bg-surface text-fg-2 hover:bg-surface-2 hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------ Layout helpers */

/** Grid for controls under/next to a figure. */
export function Controls({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  const c = cols === 1 ? "sm:grid-cols-1" : cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return <div className={`grid grid-cols-1 gap-x-6 gap-y-3 ${c}`}>{children}</div>;
}

/** Live computed values, e.g. "k = 2,09 rad/m". */
export function Readout({
  items,
}: {
  items: { label: ReactNode; value: ReactNode; color?: string }[];
}) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-surface-2 px-3 py-2 text-sm sm:grid-cols-[auto_1fr_auto_1fr]">
      {items.map((it, i) => (
        <div key={i} className="contents">
          <dt className="flex items-center gap-1.5 text-fg-2">
            {it.color && <span className="inline-block h-2 w-2 rounded-full" style={{ background: it.color }} />}
            {it.label}
          </dt>
          <dd className="font-mono tabular-nums text-fg">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Small colored legend chip row for canvas figures (identity never by color alone). */
export function Legend({ items }: { items: { label: ReactNode; color: string; dash?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-2">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <svg width="18" height="8" aria-hidden>
            <line
              x1="1"
              x2="17"
              y1="4"
              y2="4"
              style={{ stroke: it.color, strokeWidth: 2.5, strokeDasharray: it.dash ? "4 3" : undefined }}
            />
          </svg>
          {it.label}
        </span>
      ))}
    </div>
  );
}
