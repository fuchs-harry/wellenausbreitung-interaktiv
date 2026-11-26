"use client";

import { RefObject, useEffect, useRef, useState } from "react";

/** Observe an element's content-box size. Starts at `initial` (SSR-safe). */
export function useSize<T extends HTMLElement>(
  ref: RefObject<T | null>,
  initial = { width: 640, height: 300 },
) {
  const [size, setSize] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize((s) =>
        Math.abs(s.width - r.width) < 0.5 && Math.abs(s.height - r.height) < 0.5
          ? s
          : { width: r.width, height: r.height },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** True while the element is (at least partly) on screen. */
export function useInView<T extends HTMLElement>(ref: RefObject<T | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setInView(entries[0].isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Animation clock in seconds. Advances only while `playing` AND the element
 * behind `ref` is on screen (so a page with many animations stays cheap).
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   const [playing, setPlaying] = useState(true);
 *   const { t, reset } = useAnimationTime({ playing, speed: 1, ref });
 */
export function useAnimationTime({
  playing,
  speed = 1,
  ref,
}: {
  playing: boolean;
  speed?: number;
  ref?: RefObject<HTMLElement | null>;
}) {
  const [t, setT] = useState(0);
  const dummy = useRef<HTMLElement | null>(null);
  const inView = useInView(ref ?? dummy);
  const reduced = usePrefersReducedMotion();
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // prefers-reduced-motion: no autoplay. The clock only runs after the user explicitly
  // starts it (playing goes false → true after mount, i.e. "Abspielen" was pressed).
  const prevPlaying = useRef(playing);
  const userStarted = useRef(false);
  useEffect(() => {
    if (!prevPlaying.current && playing) userStarted.current = true;
    prevPlaying.current = playing;
  }, [playing]);

  const active = playing && inView;
  useEffect(() => {
    if (!active) return;
    if (reduced && !userStarted.current) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setT((v) => v + dt * speedRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, playing]);

  return { t, setT, reset: () => setT(0), reducedMotion: reduced };
}
