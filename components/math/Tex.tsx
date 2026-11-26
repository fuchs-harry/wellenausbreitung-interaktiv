import katex from "katex";

/**
 * KaTeX rendering. Works in server AND client components (no hooks).
 *
 * Always pass TeX via String.raw so backslashes survive:
 *   <M>{String.raw`\vec{E} \perp \vec{H}`}</M>                      inline
 *   <Eq num="3.9" tex={String.raw`\frac{\partial^2 e_x}{\partial z^2} - \mu\varepsilon \frac{\partial^2 e_x}{\partial t^2} = 0`} />
 *
 * Macros available: \j (upright j), \e (upright e), \dd (upright d),
 * \Re / \Im (operator Re/Im), \rot, \grad, \divg, \vecE … see MACROS below.
 */
const MACROS: Record<string, string> = {
  "\\j": "\\mathrm{j}",
  "\\e": "\\mathrm{e}",
  "\\dd": "\\mathrm{d}",
  "\\Re": "\\operatorname{Re}",
  "\\Im": "\\operatorname{Im}",
  "\\rot": "\\operatorname{rot}",
  "\\grad": "\\operatorname{grad}",
  "\\divg": "\\operatorname{div}",
  "\\vecE": "\\vec{E}",
  "\\vecH": "\\vec{H}",
  "\\vecD": "\\vec{D}",
  "\\vecB": "\\vec{B}",
  "\\vecS": "\\vec{S}",
  "\\vecP": "\\vec{P}",
  "\\vecT": "\\vec{T}",
  "\\vecA": "\\vec{A}",
  "\\vecr": "\\vec{r}",
  "\\ivec": "\\vec{i}",
};

function render(tex: string, display: boolean) {
  return katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: "ignore",
    macros: { ...MACROS },
    trust: false,
  });
}

/** Inline math. */
export function M({ children, tex }: { children?: string; tex?: string }) {
  const src = tex ?? children ?? "";
  return <span className="katex-inline" dangerouslySetInnerHTML={{ __html: render(src, false) }} />;
}

/**
 * Display equation with the Skriptum equation number on the right.
 * `num` is the number exactly as printed in the Skriptum, e.g. "3.9" or "4.1".
 * `boxed` mirrors the framed key results in the Skriptum.
 */
export function Eq({
  tex,
  num,
  boxed = false,
  label,
}: {
  tex: string;
  num?: string;
  boxed?: boolean;
  /** short caption shown above the equation, e.g. "Phasengeschwindigkeit" */
  label?: string;
}) {
  return (
    <div
      className={`my-4 ${boxed ? "rounded-lg border border-border bg-surface px-4 py-3" : ""}`}
      data-eq={num}
    >
      {label && <div className="mb-1 text-xs font-medium uppercase tracking-wide text-fg-3">{label}</div>}
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1 overflow-x-auto text-center" dangerouslySetInnerHTML={{ __html: render(tex, true) }} />
        {num && <div className="shrink-0 font-mono text-sm text-fg-3">({num})</div>}
      </div>
    </div>
  );
}
