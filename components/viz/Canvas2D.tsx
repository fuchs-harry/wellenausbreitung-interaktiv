"use client";

import { useEffect, useRef } from "react";
import { ThemeColors, useThemeColors } from "@/lib/theme";
import { useSize } from "./hooks";

export type Canvas2DInfo = { w: number; h: number; colors: ThemeColors };

/**
 * Responsive, HiDPI-correct canvas. `draw` runs after every render and on resize,
 * so driving it from React state (e.g. the animation clock `t`) just works.
 * Coordinates are CSS pixels; (0,0) is top-left.
 *
 *   <Canvas2D height={260} draw={(ctx, { w, h, colors }) => { ... }} />
 */
export function Canvas2D({
  height = 280,
  draw,
  onPointer,
  ariaLabel,
  className,
}: {
  height?: number;
  draw: (ctx: CanvasRenderingContext2D, info: Canvas2DInfo) => void;
  /** Pointer events in CSS-pixel coordinates (drag = "move" while a button is held). */
  onPointer?: (type: "down" | "move" | "up" | "hover", x: number, y: number) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width } = useSize(wrapRef, { width: 640, height });
  const colors = useThemeColors();
  const down = useRef(false);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const W = Math.round(width * dpr);
    const H = Math.round(height * dpr);
    if (cv.width !== W) cv.width = W;
    if (cv.height !== H) cv.height = H;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    draw(ctx, { w: width, h: height, colors });
    ctx.restore();
  });

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div ref={wrapRef} className={`w-full [contain:inline-size] ${className ?? ""}`} style={{ height }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        style={{ width: "100%", height, display: "block", touchAction: onPointer ? "none" : "auto" }}
        onPointerDown={(e) => {
          if (!onPointer) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = true;
          onPointer("down", ...pos(e));
        }}
        onPointerMove={(e) => onPointer?.(down.current ? "move" : "hover", ...pos(e))}
        onPointerUp={(e) => {
          down.current = false;
          onPointer?.("up", ...pos(e));
        }}
      />
    </div>
  );
}

/* ---------------- small canvas drawing helpers ---------------- */

/** Arrow from (x1,y1) to (x2,y2) with a filled head. */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
  head = 8,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const ux = dx / len;
  const uy = dy / len;
  const hl = Math.min(head, len * 0.6);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * hl * 0.8, y2 - uy * hl * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * hl - uy * hl * 0.45, y2 - uy * hl + ux * hl * 0.45);
  ctx.lineTo(x2 - ux * hl + uy * hl * 0.45, y2 - uy * hl - ux * hl * 0.45);
  ctx.closePath();
  ctx.fill();
}

/** Text label with a halo so it stays legible over field maps. */
export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  colors: ThemeColors,
  opts: { color?: string; align?: CanvasTextAlign; baseline?: CanvasTextBaseline; size?: number; bold?: boolean } = {},
) {
  ctx.font = `${opts.bold ? "600 " : ""}${opts.size ?? 13}px Geist, system-ui, sans-serif`;
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = opts.baseline ?? "middle";
  ctx.lineWidth = 3;
  ctx.strokeStyle = colors.surface;
  ctx.lineJoin = "round";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = opts.color ?? colors.fg;
  ctx.fillText(text, x, y);
}
