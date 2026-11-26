# Contributing

Thanks for helping. The most valuable contributions are **corrections**: a sign, index or
exponent that differs from the lecture, a figure whose curve is in the wrong place, or a wrong
equation number. Please cite the equation number and the slide or page in your issue or pull
request. New figures and reference-value tests for the `physics.ts` modules are welcome too.

The app is a companion to the TU Wien course **Wellenausbreitung (VU 389.232)**. UI and
explanatory text are **German** and use the Skriptum's terminology and notation.

---

## 1. The hard rule: only the course material's equations

**Every formula you display or compute with must come from the course material** (lecture
notes and slides including the lecturer's handwritten notes, the exercise notes, the question
catalogue). No additional physics or mathematics.

- Cite each formula with its equation number, e.g. `(3.9)`. If a formula has no number, cite
  the slide or page (e.g. "Folie 44" / "S. 23").
- Use the lecture's notation and sign conventions exactly: time dependence `e^{jωt}`, waves
  `e^{-jkz}`, `j` as imaginary unit, `η` for the Wellenwiderstand, `Γ`/`T` for reflection and
  transmission factors, lowercase `e_x(z,t)` for real time functions, uppercase for phasors.
- **Allowed:** evaluating a lecture equation numerically over a parameter range, plotting it,
  animating its time dependence via `Re{… e^{jωt}}`, numerically solving a lecture equation
  that has no closed form (root finding, numerical integration of an integral the lecture
  defines), unit conversions, and plain geometry needed to *draw* a figure.
- **Not allowed:** formulas the material does not contain (textbook closed forms, extra
  approximations or effects), extra derivations, "fun fact" equations. If a figure would need
  a formula the material lacks, leave it out.
- Transcribe carefully and zoom into small or handwritten equations. Where a printed equation
  was corrected by hand, use the corrected version. The chapter 1–5 slide decks of WS 2026/27
  take precedence over the older complete deck.
- Put every physics function in `components/chapters/kN/physics.ts`, each with a comment
  `// Gl. (x.y)` naming the equation it implements. This file is what gets reviewed against
  the slides.
- If you find an inconsistency in the source material, compute with the self-consistent form,
  mark it on the chapter page with a `Note kind="hinweis"`, and add a row to
  [`HINWEISE_SKRIPTUM.md`](./HINWEISE_SKRIPTUM.md).

Do **not** commit course material: no PDFs, no page images or crops, no copied text passages.

## 2. Where things go

- `app/kapitel/N/page.tsx`: the chapter page (server component).
- `components/chapters/kN/`: the chapter's client figure components and its `physics.ts`.

Keep chapter work inside these two places. Changes to shared components, `lib/`,
`globals.css` or dependencies belong in a separate pull request with a short rationale.

## 3. Building blocks

Read the source files for the full props. Reference usage: `components/examples/ExampleViz.tsx`,
rendered at `/werkstatt`.

**Page structure** (`@/components/course/Course`, server-safe):
- `ChapterShell n toc intro`: page frame, sticky table of contents, prev/next.
  `toc = [{ id: "3.1", title }]`.
- `Section id title`, `Sub id title`: numbered like the Skriptum; ids create anchors.
- `Prose`: serif running text.
- `VizCard title eqs observe caption`: frame for one interactive figure; `eqs` = equation
  numbers used; `observe` = 2–4 "Beobachte" bullets (what to try and what to notice).
- `Note kind="merke" | "hinweis" | "pruefung"`: highlighted remark.
- `Questions items=[{ q, a? }]`: optional self-test.

**Math** (`@/components/math/Tex`):
- `<M>{String.raw`\vec E`}</M>` inline; `<Eq num="3.9" tex={String.raw`…`} boxed label="…" />`
  display. Always use `String.raw`. Macros: `\j \e \dd \Re \Im \rot \grad \divg \vecE \vecH …`.

**Visualization** (`@/components/viz/…`, client):
- `Plot`: responsive SVG line plot with `x`/`y` axes (`domain, label, log?, ticks?`), `series`,
  `markers`, `vlines`, `hlines`, render props with scales for custom SVG, and
  `onPointerData(x, y, type)` for dragging in data coordinates. Hover tooltip built in.
- `Canvas2D height draw(ctx, { w, h, colors }) onPointer` plus `drawArrow`, `drawLabel`.
- `Scene3D up extent center initialView draw(g)`: orthographic 3D, drag to rotate.
- `FieldMap xDomain yDomain value(x,y) range colormap cell overlay colorbarLabel`: heat map of
  a scalar field with a canvas overlay in data coordinates.
- `hooks`: `useAnimationTime({ playing, speed, ref })` (pauses off-screen; always pass a `ref`),
  `useSize`, `useInView`, `usePrefersReducedMotion`.

**Controls** (`@/components/controls/Controls`): `Slider` (`log`, `format`, `unit`),
`Segmented`, `Toggle`, `PlayButton`, `Button`, `Controls` (grid), `Readout`, `Legend`.

**Lib:** `@/lib/complex` (complex arithmetic incl. `sqrtDecaying`, `expj`, `instant`),
`@/lib/math` (`linspace`, `logspace`, `niceTicks`, `seededRandom`, …), `@/lib/format`
(German decimal comma), `@/lib/constants` (lecture values of `EPS0`, `C0`, `MU0`, `ETA0`, `SIGMA`),
`@/lib/theme` (`useThemeColors()` for canvas).

## 4. Design rules

- **Simple and clear beats rich.** One idea per figure, an obvious "what changes when I move
  this". 4–8 figures per chapter, each tied to a key equation. Few sliders, defaults that
  already show the effect.
- **Colours only via tokens**: SVG `style={{ stroke: "var(--c-e)" }}` or Tailwind classes
  (`text-e`, `stroke-h`, `bg-surface`); canvas via `useThemeColors()`. Never hard-code hex.
  Light and dark mode must both work.
- **Fixed physics roles:** E field `--c-e` (blue), H field `--c-h` (orange), power / Poynting /
  energy flow `--c-s` (aqua). Generic curves use `--c-1 … --c-8` in order, consistently within
  a chapter. Signed field maps: diverging; magnitudes: sequential.
- Identity never by colour alone: two or more series get a legend, arrows are labelled ("E",
  "H", "S"), dashed vs. solid where helpful.
- Labels with units and German decimal comma; axis labels like `"Θ₁ in °"`.
- Per section: 2–5 sentences of prose explaining what the equation says and what to look for,
  then the key equation(s), then the figure. No long derivations.
- Every animation has a `PlayButton`. Keep per-frame work modest (`FieldMap` `cell` ≥ 3 when
  animated; under ~60k evaluations per frame).
- Figures must work at 360 px width; heights 220–380 px.
- `ariaLabel` on every canvas and plot.

## 5. Technical rules

- Client components start with `"use client"`. Pages stay server components.
- No `Math.random()`, `Date.now()`, `new Date()` or `performance.now()` during render (use
  `seededRandom`; time comes from `useAnimationTime`).
- No network requests, no new dependencies, no images from the course material.
- Do not call `setState` synchronously inside `useEffect` (lint rule
  `react-hooks/set-state-in-effect`); derive values during render.
- German text with real umlauts (UTF-8).
- Next.js 16 differs from older versions: check `node_modules/next/dist/docs/` before using
  anything beyond plain pages and client components (see [`AGENTS.md`](./AGENTS.md)).

## 6. Checks before opening a pull request

```bash
npx tsc --noEmit --incremental false
npx eslint .
npm run dev    # then open http://localhost:3000/kapitel/N
```

Look at the page at 1280 px and at 375 px width, in light and dark mode. Check that nothing
overflows horizontally, overlaps or clips, that labels are readable, that there are no console
errors or hydration warnings, and that curves sit where the physics says. Spot-check values
against the lecture, e.g. a Brewster angle, a cut-off frequency, or an exercise result.
