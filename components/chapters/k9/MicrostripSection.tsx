/**
 * Querschnitt einer Mikrostreifenleitung (S. 166/167) mit QUALITATIVEM E-Feldbild.
 * Reine Zeichengeometrie – keine Feldberechnung. Wie weit die Feldlinien in die Luft
 * ausgreifen, wird nur vom Füllfaktor q gesteuert (q → 0,5: viel Feld in Luft,
 * q → 1: Feld fast nur im Substrat, wie bei der Parallelplattenleitung).
 * Plain component (no hooks): the caller passes the pixel width.
 */

const r2 = (v: number) => Math.round(v * 100) / 100;

type Pt = [number, number];

/** point + unit tangent of a cubic Bézier at parameter t */
function cubicAt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number) {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const l = Math.hypot(dx, dy) || 1;
  return { x, y, tx: dx / l, ty: dy / l };
}

function arrowHead(x: number, y: number, tx: number, ty: number, s = 6) {
  const bx = x - tx * s;
  const by = y - ty * s;
  const nx = -ty * s * 0.5;
  const ny = tx * s * 0.5;
  return `M${r2(x + tx * 2)},${r2(y + ty * 2)}L${r2(bx + nx)},${r2(by + ny)}L${r2(bx - nx)},${r2(by - ny)}Z`;
}

type Line = { d: string; head: string; op?: number };

function cubicLine(p0: Pt, p1: Pt, p2: Pt, p3: Pt, tArrow = 0.5): Line {
  const a = cubicAt(p0, p1, p2, p3, tArrow);
  const d = `M${r2(p0[0])},${r2(p0[1])}C${r2(p1[0])},${r2(p1[1])} ${r2(p2[0])},${r2(p2[1])} ${r2(p3[0])},${r2(p3[1])}`;
  return { d, head: arrowHead(a.x, a.y, a.tx, a.ty) };
}

export function MicrostripSection({
  width,
  height = 220,
  wh,
  q,
  showField = true,
  label = true,
  erLabel = "εr",
}: {
  width: number;
  height?: number;
  /** w/h */
  wh: number;
  /** Füllfaktor (steuert nur das qualitative Feldbild) */
  q: number;
  showField?: boolean;
  label?: boolean;
  erLabel?: string;
}) {
  const W = Math.max(280, width);
  const cx = W / 2;
  const maxStrip = W - 150;
  const hpx = Math.min(Math.min(78, height * 0.36), maxStrip / wh);
  const w = wh * hpx;
  const yg = height - 34; // top of ground plane
  const ys = yg - hpx; // substrate surface
  const ts = 5; // strip thickness (drawing only)
  const xL = cx - w / 2;
  const xR = cx + w / 2;
  const air = Math.max(0, Math.min(1, (1 - q) / 0.5)); // 1 at q = 0,5 … 0 at q = 1

  const lines: Line[] = [];
  if (showField) {
    // under the strip: straight, homogeneous
    const n = Math.max(1, Math.round(w / 15));
    for (let i = 0; i < n; i++) {
      const x = xL + ((i + 0.5) * w) / n;
      lines.push(cubicLine([x, ys], [x, ys + hpx / 3], [x, yg - hpx / 3], [x, yg], 0.55));
    }
    const side = (sgn: 1 | -1) => {
      const e = sgn > 0 ? xR : xL;
      const X = (dx: number) => e + sgn * dx;
      // fringe lines inside the substrate
      for (let k = 1; k <= 2; k++) {
        const end = 0.45 * k * hpx;
        lines.push(cubicLine([X(0), ys + 1], [X(end * 0.55), ys + hpx * 0.12], [X(end * 0.9), yg - hpx * 0.45], [X(end), yg], 0.45));
      }
      // lines through the air: their reach shrinks with q, the outer ones fade out
      const reach = 0.45 + 0.75 * air;
      for (let k = 1; k <= 3; k++) {
        const op = Math.max(0, Math.min(1, 3 * air - (k - 1) + 0.15));
        if (op <= 0.02) continue;
        const x0 = X(-Math.min(w / 2 - 1, 3 * (k - 1)));
        const y0 = ys - ts;
        const hk = hpx * reach * (0.35 + 0.42 * k);
        const xk = X(hpx * reach * (0.55 + 0.6 * k) + 4);
        const top = cubicLine([x0, y0], [x0 + sgn * hk * 0.15, y0 - hk], [xk, y0 - hk * 0.95], [xk, ys], 0.5);
        const bot = `M${r2(xk)},${r2(ys)}C${r2(xk + sgn * hpx * 0.18)},${r2(ys + hpx * 0.35)} ${r2(xk + sgn * hpx * 0.3)},${r2(yg - hpx * 0.3)} ${r2(xk + sgn * hpx * 0.32)},${r2(yg)}`;
        lines.push({ d: top.d + bot.replace(/^M[^C]+/, ""), head: top.head, op: Math.round(op * 100) / 100 });
      }
    };
    side(1);
    side(-1);
  }

  const clipId = `k9clip${Math.round(W)}${Math.round(height)}`;
  return (
    <svg width={W} height={height} role="img" aria-label="Querschnitt einer Mikrostreifenleitung mit qualitativem Feldbild" className="block">
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={W} height={yg + 6} />
        </clipPath>
      </defs>
      {/* substrate and ground */}
      <rect x={8} y={r2(ys)} width={W - 16} height={r2(hpx)} style={{ fill: "var(--medium-2)", stroke: "var(--border)" }} />
      <rect x={8} y={r2(yg)} width={W - 16} height={6} style={{ fill: "var(--conductor)", stroke: "var(--fg-3)", strokeWidth: 0.8 }} />
      {/* field lines */}
      <g clipPath={`url(#${clipId})`}>
        {lines.map((l, i) => (
          <g key={i} opacity={l.op ?? 1}>
            <path d={l.d} style={{ fill: "none", stroke: "var(--c-e)", strokeWidth: 1.4, strokeOpacity: 0.9 }} />
            <path d={l.head} style={{ fill: "var(--c-e)" }} />
          </g>
        ))}
      </g>
      {/* strip */}
      <rect x={r2(xL)} y={r2(ys - ts)} width={r2(Math.max(2, w))} height={ts} style={{ fill: "var(--conductor)", stroke: "var(--fg-3)", strokeWidth: 0.8 }} />
      {label && (
        <g fontSize={12} style={{ fill: "var(--fg-2)", paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 3, strokeLinejoin: "round" }}>
          <text x={14} y={20}>Luft (ε₀)</text>
          <text x={14} y={r2(ys + 16)}>Substrat {erLabel}</text>
          <text x={14} y={r2(yg + 22)}>Grundplatte</text>
          {/* h dimension */}
          <line x1={W - 22} x2={W - 22} y1={r2(ys)} y2={r2(yg)} style={{ stroke: "var(--fg-2)", strokeWidth: 1 }} />
          <line x1={W - 27} x2={W - 17} y1={r2(ys)} y2={r2(ys)} style={{ stroke: "var(--fg-2)", strokeWidth: 1 }} />
          <line x1={W - 27} x2={W - 17} y1={r2(yg)} y2={r2(yg)} style={{ stroke: "var(--fg-2)", strokeWidth: 1 }} />
          <text x={W - 28} y={r2((ys + yg) / 2 + 4)} textAnchor="end">h</text>
          {/* w dimension */}
          <text x={r2(cx)} y={r2(ys - ts - 8)} textAnchor="middle">w</text>
          {showField && (
            <text x={r2(xR + 6)} y={r2(ys + hpx * 0.55)} style={{ fill: "var(--c-e)" }} fontWeight={600}>
              E
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
