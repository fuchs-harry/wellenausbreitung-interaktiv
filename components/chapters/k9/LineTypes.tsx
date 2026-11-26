/**
 * Leitungstypen im Querschnitt (S. 166) – statische Skizzen, server-safe (keine Hooks).
 * Grau: Dielektrikum, dunkel: Metall. Ausbreitung in z-Richtung (in die Zeichenebene).
 */
import { ReactNode } from "react";

const sub = { fill: "var(--medium-2)", stroke: "var(--border)" };
const met = { fill: "var(--conductor)", stroke: "var(--fg-3)", strokeWidth: 0.8 };

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-surface px-2 py-2">
      <svg viewBox="0 0 160 84" className="block h-auto w-full max-w-[180px]" role="img" aria-label={title}>
        {children}
      </svg>
      <div className="text-center text-xs leading-tight text-fg-2">{title}</div>
    </div>
  );
}

export function LineTypes() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Card title="Mikrostreifenleitung">
        <rect x={15} y={36} width={130} height={30} style={sub} />
        <rect x={15} y={66} width={130} height={5} style={met} />
        <rect x={62} y={31} width={36} height={5} style={met} />
      </Card>
      <Card title="Koplanarleitung">
        <rect x={15} y={36} width={130} height={34} style={sub} />
        <rect x={15} y={31} width={45} height={5} style={met} />
        <rect x={66} y={31} width={28} height={5} style={met} />
        <rect x={100} y={31} width={45} height={5} style={met} />
      </Card>
      <Card title="Koplanare Zweibandleitung">
        <rect x={15} y={36} width={130} height={34} style={sub} />
        <rect x={42} y={31} width={34} height={5} style={met} />
        <rect x={84} y={31} width={34} height={5} style={met} />
      </Card>
      <Card title="Geschirmte Streifenleitung (Triplate)">
        <rect x={15} y={14} width={130} height={56} style={sub} />
        <rect x={15} y={10} width={130} height={4} style={met} />
        <rect x={15} y={70} width={130} height={4} style={met} />
        <rect x={62} y={40} width={36} height={4} style={met} />
      </Card>
      <Card title="Geschirmte Doppelleitung">
        <rect x={15} y={14} width={130} height={56} style={sub} />
        <rect x={15} y={10} width={130} height={4} style={met} />
        <rect x={15} y={70} width={130} height={4} style={met} />
        <rect x={44} y={40} width={30} height={4} style={met} />
        <rect x={86} y={40} width={30} height={4} style={met} />
      </Card>
      <Card title="Bildleitung (Image Guide)">
        <rect x={60} y={10} width={40} height={36} style={sub} />
        <rect x={15} y={46} width={130} height={4} style={met} />
        <rect x={60} y={50} width={40} height={30} style={{ fill: "none", stroke: "var(--fg-3)", strokeDasharray: "3 3" }} />
      </Card>
      <Card title="Offene Schlitzleitung (Slotline)">
        <rect x={15} y={36} width={130} height={34} style={sub} />
        <rect x={15} y={31} width={55} height={5} style={met} />
        <rect x={90} y={31} width={55} height={5} style={met} />
      </Card>
      <Card title="Geometrie: w, t, h (S. 167)">
        <rect x={15} y={36} width={130} height={30} style={sub} />
        <rect x={15} y={66} width={130} height={5} style={met} />
        <rect x={62} y={31} width={36} height={5} style={met} />
        <g style={{ stroke: "var(--fg-2)" }}>
          <line x1={62} x2={98} y1={22} y2={22} />
          <line x1={62} x2={62} y1={18} y2={26} />
          <line x1={98} x2={98} y1={18} y2={26} />
          <line x1={150} x2={150} y1={36} y2={66} />
          <line x1={146} x2={154} y1={36} y2={36} />
          <line x1={146} x2={154} y1={66} y2={66} />
          <line x1={104} x2={112} y1={31} y2={31} />
          <line x1={104} x2={112} y1={36} y2={36} />
        </g>
        <g fontSize={11} style={{ fill: "var(--fg-2)" }}>
          <text x={80} y={15} textAnchor="middle" fontStyle="italic">w</text>
          <text x={143} y={55} textAnchor="end" fontStyle="italic">h</text>
          <text x={115} y={36} fontStyle="italic">t</text>
        </g>
      </Card>
    </div>
  );
}

/** Symmetrische Streifenleitung (S. 181): Symmetrieebene, I = I′, U = U′ */
export function SymmetricLine() {
  return (
    <svg viewBox="0 0 380 150" className="mx-auto block h-auto w-full max-w-[440px]" role="img" aria-label="Symmetrische Streifenleitung mit Symmetrieebene">
      <rect x={10} y={35} width={190} height={80} style={sub} />
      <rect x={60} y={27} width={90} height={8} style={met} />
      <rect x={60} y={115} width={90} height={8} style={met} />
      <line x1={4} x2={206} y1={75} y2={75} style={{ stroke: "var(--fg-2)", strokeDasharray: "6 4", strokeWidth: 1.2 }} />
      <g style={{ stroke: "var(--fg-2)" }}>
        <line x1={185} x2={185} y1={35} y2={75} />
        <line x1={185} x2={185} y1={75} y2={115} />
      </g>
      <g fontSize={12} style={{ fill: "var(--fg-2)" }}>
        <text x={190} y={58} fontStyle="italic">h</text>
        <text x={190} y={98} fontStyle="italic">h</text>
        <text x={105} y={18} textAnchor="middle" fontStyle="italic">w</text>
        <text x={14} y={70}>Symmetrieebene</text>
      </g>
      {/* equivalent picture */}
      <g style={{ stroke: "var(--fg)" }}>
        <line x1={235} x2={300} y1={35} y2={35} />
        <line x1={235} x2={300} y1={73} y2={73} />
        <line x1={235} x2={300} y1={77} y2={77} />
        <line x1={235} x2={300} y1={115} y2={115} />
      </g>
      <g style={{ stroke: "var(--c-e)", fill: "var(--c-e)" }}>
        <line x1={250} x2={250} y1={42} y2={64} strokeWidth={1.5} />
        <path d="M246,60L250,68L254,60Z" />
        <line x1={250} x2={250} y1={84} y2={106} strokeWidth={1.5} />
        <path d="M246,102L250,110L254,102Z" />
      </g>
      <g fontSize={12} style={{ fill: "var(--fg)" }}>
        <text x={258} y={58} fontStyle="italic">U</text>
        <text x={258} y={100} fontStyle="italic">U′</text>
        <text x={306} y={39}>⊗ I</text>
        <text x={306} y={80}>⊙ I ⊗ I′</text>
        <text x={306} y={119}>⊙ I′</text>
        <text x={240} y={140}>I = I′, U = U′</text>
      </g>
    </svg>
  );
}
