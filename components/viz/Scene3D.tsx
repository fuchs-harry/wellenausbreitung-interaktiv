"use client";

import { useRef, useState } from "react";
import { ThemeColors } from "@/lib/theme";
import { Canvas2D, drawArrow, drawLabel } from "./Canvas2D";

export type Vec3 = [number, number, number];

export type View3D = {
  /** rotation about the vertical screen axis (rad) */
  azimuth: number;
  /** tilt: positive = looking down from above (rad) */
  elevation: number;
};

type Style = { color?: string; width?: number; dash?: number[]; alpha?: number };

/** Drawing API handed to `draw`. All positions in world coordinates. */
export type Scene3DApi = {
  ctx: CanvasRenderingContext2D;
  colors: ThemeColors;
  w: number;
  h: number;
  /** world → screen [px, py, depth]; larger depth = closer to viewer */
  project: (p: Vec3) => [number, number, number];
  line: (a: Vec3, b: Vec3, s?: Style) => void;
  polyline: (pts: Vec3[], s?: Style) => void;
  arrow: (from: Vec3, to: Vec3, s?: Style & { head?: number }) => void;
  /** Filled polygon (e.g. a plane, an interface). */
  poly: (pts: Vec3[], fill: string, alpha?: number) => void;
  text: (p: Vec3, str: string, s?: { color?: string; size?: number; bold?: boolean; align?: CanvasTextAlign }) => void;
  /** Draw labelled coordinate axes from the origin. */
  axes: (len?: number | Vec3, labels?: [string, string, string]) => void;
};

/**
 * Orthographic 3D view on a 2D canvas, drag to rotate.
 *
 * `up` picks which world axis points up on screen:
 *   up="x": z → right, x → up, y → toward viewer   (Skriptum style for HEW pictures: E = e_x vertical, z = propagation)
 *   up="y": x → right, y → up, z → toward viewer
 *   up="z": x → right, z → up, y → into the screen
 *
 *   <Scene3D up="x" extent={2} draw={(g) => { g.axes(1.5); g.polyline(pts, { color: g.colors.e }); }} />
 */
export function Scene3D({
  height = 340,
  up = "x",
  extent = 1.5,
  center = [0, 0, 0],
  initialView = { azimuth: -0.55, elevation: 0.35 },
  draw,
  ariaLabel,
}: {
  height?: number;
  up?: "x" | "y" | "z";
  /** half-size of the visible world region; sets the zoom */
  extent?: number;
  /** world point drawn at the canvas center */
  center?: Vec3;
  initialView?: View3D;
  draw: (g: Scene3DApi) => void;
  ariaLabel?: string;
}) {
  const [view, setView] = useState<View3D>(initialView);
  const last = useRef<[number, number] | null>(null);

  return (
    <div className="relative">
      <Canvas2D
        height={height}
        ariaLabel={ariaLabel}
        onPointer={(type, x, y) => {
          if (type === "down") last.current = [x, y];
          else if (type === "move" && last.current) {
            const [lx, ly] = last.current;
            last.current = [x, y];
            setView((v) => ({
              azimuth: v.azimuth + (x - lx) * 0.01,
              elevation: Math.max(-1.45, Math.min(1.45, v.elevation + (y - ly) * 0.01)),
            }));
          } else if (type === "up") last.current = null;
        }}
        draw={(ctx, { w, h, colors }) => {
          const sc = Math.min(w, h) / (2 * extent);
          const ca = Math.cos(view.azimuth);
          const sa = Math.sin(view.azimuth);
          const ce = Math.cos(view.elevation);
          const se = Math.sin(view.elevation);

          // world → (a: right, u: up, b: toward viewer) before orbit
          const basis = (p: Vec3): Vec3 => {
            const q: Vec3 = [p[0] - center[0], p[1] - center[1], p[2] - center[2]];
            if (up === "x") return [q[2], q[0], q[1]];
            if (up === "y") return [q[0], q[1], q[2]];
            return [q[0], q[2], -q[1]];
          };
          const project = (p: Vec3): [number, number, number] => {
            const [a, u, b] = basis(p);
            const X = a * ca + b * sa;
            const Z = -a * sa + b * ca;
            const Ys = u * ce - Z * se;
            const depth = Z * ce + u * se;
            return [w / 2 + X * sc, h / 2 - Ys * sc, depth];
          };
          const stroke = (s?: Style) => {
            ctx.strokeStyle = s?.color ?? colors.fg;
            ctx.lineWidth = s?.width ?? 2;
            ctx.globalAlpha = s?.alpha ?? 1;
            ctx.setLineDash(s?.dash ?? []);
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
          };
          const reset = () => {
            ctx.globalAlpha = 1;
            ctx.setLineDash([]);
          };
          const api: Scene3DApi = {
            ctx,
            colors,
            w,
            h,
            project,
            line: (a, b, s) => {
              const A = project(a);
              const B = project(b);
              stroke(s);
              ctx.beginPath();
              ctx.moveTo(A[0], A[1]);
              ctx.lineTo(B[0], B[1]);
              ctx.stroke();
              reset();
            },
            polyline: (pts, s) => {
              if (pts.length < 2) return;
              stroke(s);
              ctx.beginPath();
              pts.forEach((p, i) => {
                const P = project(p);
                if (i === 0) ctx.moveTo(P[0], P[1]);
                else ctx.lineTo(P[0], P[1]);
              });
              ctx.stroke();
              reset();
            },
            arrow: (from, to, s) => {
              const A = project(from);
              const B = project(to);
              ctx.globalAlpha = s?.alpha ?? 1;
              drawArrow(ctx, A[0], A[1], B[0], B[1], s?.color ?? colors.fg, s?.width ?? 2, s?.head ?? 9);
              reset();
            },
            poly: (pts, fill, alpha = 0.25) => {
              ctx.globalAlpha = alpha;
              ctx.fillStyle = fill;
              ctx.beginPath();
              pts.forEach((p, i) => {
                const P = project(p);
                if (i === 0) ctx.moveTo(P[0], P[1]);
                else ctx.lineTo(P[0], P[1]);
              });
              ctx.closePath();
              ctx.fill();
              reset();
            },
            text: (p, str, s) => {
              const P = project(p);
              drawLabel(ctx, str, P[0], P[1], colors, {
                color: s?.color,
                size: s?.size,
                bold: s?.bold,
                align: s?.align ?? "center",
              });
            },
            axes: (len = 1, labels = ["x", "y", "z"]) => {
              const L: Vec3 = typeof len === "number" ? [len, len, len] : len;
              const o: Vec3 = [0, 0, 0];
              const ends: Vec3[] = [
                [L[0], 0, 0],
                [0, L[1], 0],
                [0, 0, L[2]],
              ];
              ends.forEach((e, i) => {
                const P = project(o);
                const Q = project(e);
                drawArrow(ctx, P[0], P[1], Q[0], Q[1], colors.axis, 1.25, 7);
                const lab: Vec3 = [e[0] * 1.1, e[1] * 1.1, e[2] * 1.1];
                const R = project(lab);
                drawLabel(ctx, labels[i], R[0], R[1], colors, { color: colors.fg2, align: "center", size: 13 });
              });
            },
          };
          draw(api);
        }}
      />
      <div className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-fg-3">Ziehen zum Drehen</div>
    </div>
  );
}
