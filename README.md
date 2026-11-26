# Wellenausbreitung interaktiv

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)

Interactive visualizations and numerical simulations for the lecture
**Wellenausbreitung** (Wave Propagation, VU 389.232) at TU Wien. Each of the 13 chapters of the
lecture notes is a web page whose figures evaluate the lecture's own equations live while the
reader changes the parameters. The interface and all explanatory text are in German and use the
notation of the Skriptum.

> **Unofficial.** This is a student project. TU Wien and the course staff have not affiliated
> with or endorsed it. The lecture material is the authority for the exam. If a figure and the
> Skriptum disagree, check [`HINWEISE_SKRIPTUM.md`](./HINWEISE_SKRIPTUM.md) and the lecture.

---

## Motivation

The course goes from Maxwell's equations to plane waves, interfaces, guided waves (hollow
waveguides, coaxial, dielectric and microstrip lines), diffraction, antennas, radio-link budgets
and multipath channels. Nearly all of it is written as closed-form equations with several
parameters, and printed figures show only a few fixed parameter sets. This project makes the
dependencies directly explorable: Fresnel coefficients over angle and refractive index,
waveguide mode charts over frequency, the dispersion of a dielectric slab, Rice fading
statistics over the K-factor, and so on.

## Design principle: source fidelity

The central constraint is that **every equation shown or computed comes from the course
material**: the lecture notes and slides, the exercise notes, and the question catalogue.

- **Citations.** Every formula carries the lecture's equation number, e.g. `(3.9)`, or the
  slide/page number if it has none. Readers can look each one up in their own copy.
- **Conventions.** The figures use the lecture's notation and sign conventions: time dependence
  $e^{j\omega t}$, propagation $e^{-jkz}$, $j$ as imaginary unit, $\eta$ for the
  Wellenwiderstand, $\Gamma$/$T$ for reflection/transmission factors.
- **Allowed operations.** Numerical evaluation of a lecture equation over a parameter range,
  animation through $\mathrm{Re}\lbrace\underline{X}\,e^{j\omega t}\rbrace$ (how the lecture defines
  instantaneous values), numerical solution of lecture equations without a closed form, unit
  conversion, and the plain geometry needed to draw a figure.
- **Excluded.** Textbook formulas, approximations or effects that the course material does not
  contain.
- **Single review surface.** Each chapter's physics lives in one file,
  `components/chapters/kN/physics.ts`. Every function there is annotated with the equation it
  implements (`// Gl. (x.y)`), so the file can be checked line by line against the slides.

Physical constants use the lecture's values ([`lib/constants.ts`](./lib/constants.ts)):
$\varepsilon_0 = 8{,}854\cdot10^{-12}\,\mathrm{As/Vm}$, $c_0 = 2{,}99792458\cdot10^{8}\,\mathrm{m/s}$,
and $\mu_0 = 1/(c_0^2\varepsilon_0)$, which keeps $c_0 = 1/\sqrt{\varepsilon_0\mu_0}$ exact.

## Numerical methods

Most figures evaluate closed-form expressions in complex arithmetic
([`lib/complex.ts`](./lib/complex.ts)), with an explicit choice of the decaying branch of
complex square roots. Where the lecture defines a quantity only implicitly or as an integral:

| Quantity | Lecture eq. | Method | Location |
|---|---|---|---|
| Energy balance in a lossy slab (Poynting theorem) | Kap. 2 | composite Simpson rule over $z$ | `components/chapters/k2/physics.ts` |
| TE/TM modes of the dielectric slab waveguide | Kap. 8 | bisection on the transcendental characteristic equation | `components/chapters/k8/physics.ts` |
| Crossover of conductor and dielectric loss in microstrip | Kap. 9 | bisection in $\log f$ | `components/chapters/k9/LossViz.tsx` |
| Microstrip synthesis from the nomogram | Abb. 9.3 | curves digitized from the figure, interpolated (the slide's own method: "aus Abbildung bestimmen") | `components/chapters/k9/` |
| Fresnel integrals $C(v)$, $S(v)$ for knife-edge diffraction | (10.3) | Gauss–Legendre quadrature on a precomputed cumulative table | `components/chapters/k10/physics.ts` |
| Equivalent solid angle $\Omega_{\ddot{a}}$ of a radiation pattern | (11.24) | Simpson in $\vartheta$, trapezoid in $\varphi$ | `components/chapters/k11/physics.ts` |
| Rice distribution, $e^{-x}I_0(x)$ | (12.19) | Simpson rule on the integral representation, scaled against overflow | `components/chapters/k13/physics.ts` |
| N-wave multipath simulation | Kap. 13 | seeded pseudo-random generator (reproducible, no `Math.random()`) | `lib/math.ts` |

## Verification

- **Against worked results.** Figure defaults reproduce published values, e.g. Brewster angles,
  cut-off frequencies, and the numerical results of the exercise notes. These were spot-checked
  during development.
- **Errata.** Transcription and recomputation found inconsistencies in the source material. All
  of them are listed in [`HINWEISE_SKRIPTUM.md`](./HINWEISE_SKRIPTUM.md): 16 probable errors (a
  printed formula contradicts other equations on the same slide, the exercise results, or the
  question catalogue) and 17 decisions on how to read ambiguous handwritten corrections or
  duplicated equation numbers. The app always computes with the self-consistent form and marks
  the affected spot with a "Hinweis" on the chapter page.
- **Static checks.** TypeScript in strict mode and ESLint (`eslint-config-next`) pass without
  warnings.
- **Limitation.** There is no automated numerical test suite yet. Reference-value tests for the
  `physics.ts` modules would be a welcome contribution.

## Contents

13 chapter pages with 87 interactive figures in total.

| Chapter | Figures | Topics |
|---|---:|---|
| 1 Einleitung (introduction) | 5 | isotropic radiator, optical fibre vs. free space, distance doubling, dB trainer, dB ↔ Np |
| 2 Grundgleichungen (Maxwell's equations) | 7 | charge relaxation, loss angle, Poynting balance, phasors and time averages, boundary conditions, separation of variables |
| 3 Homogene ebene Welle (plane wave) | 8 | d'Alembert solution, plane wave in 3D, energy, periodicity, polarization, parallel-plate line, attenuation |
| 4 Grenzflächen (interfaces) | 7 | phase matching, Fresnel equations, total internal reflection, lossy media, metal wall, plate modes, cut-off |
| 5 Oberflächenwelle (surface wave) | 7 | $s(f)$, exact vs. approximate attenuation, field picture, rotating fields, current integral, skin depth, wire resistance |
| 6 Hohlleiter (hollow waveguides) | 8 | mode chart, dispersion, field patterns, wave impedance, TE₁₀, attenuation, cavity resonator |
| 7 Koaxialleitungen (coaxial lines) | 7 | TEM field, line constants, Heaviside condition, attenuation, optimal dimensions, voltage step, time response |
| 8 Dielektrische Wellenleiter (dielectric waveguides) | 6 | boundary condition, graphical solution, dispersion, $v_p$/$v_g$, mode profiles, longitudinal section |
| 9 Streifenleitungen (microstrip) | 6 | filling factor, analysis, nomogram synthesis, dispersion, cut-off frequencies, losses |
| 10 Wellen und Hindernisse (obstacles) | 5 | surface roughness, knife edge, Fresnel integrals as phasors, shadow map, Fresnel ellipsoid |
| 11 Antennen (antennas) | 8 | far-field approximation, Hertzian dipole, directivity/gain, parabolic antenna, EIRP, radiation resistance, standing waves, MEG |
| 12 Richtfunk, Pegelplan, Radar (radio links, level diagram, radar) | 6 | gain vs. aperture, free-space loss, noise, level diagram, JWST downlink, radar equation |
| 13 Mehrwegeausbreitung (multipath) | 7 | two-path channel, interference while driving, Doppler, N-wave simulation, fading, bandwidth, ISI |

## Getting started

Requirements: Node.js 20.9 or newer.

```bash
git clone https://github.com/fuchs-harry/wellenausbreitung-interaktiv.git
cd wellenausbreitung-interaktiv
npm install
npm run dev          # http://localhost:3000
```

Production build: `npm run build && npm start`. The app makes no network requests at runtime
and stores nothing except the light/dark preference in `localStorage`.

## Architecture

| Path | Contents |
|---|---|
| `app/kapitel/N/page.tsx` | chapter page (server component): prose, equations, figures |
| `components/chapters/kN/` | the chapter's figures (client components) and `physics.ts` with all of its formulas |
| `components/viz/` | rendering primitives: `Plot` (SVG), `Canvas2D`, `Scene3D` (small orthographic 3D renderer, no WebGL), `FieldMap` (scalar field heat map), animation hooks |
| `components/controls/` | sliders (linear/log), segmented controls, toggles, play button, live readouts, legends |
| `components/course/` | page frame, sections, `VizCard`, notes, self-tests |
| `components/math/Tex.tsx` | KaTeX: `<M>` inline, `<Eq num="3.9">` display |
| `lib/` | complex arithmetic, numerics, German number formatting (decimal comma), constants, colour tokens |
| `app/werkstatt/` | reference page for the building blocks |

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, KaTeX. No other runtime
dependencies.

**Visual conventions.** Physical quantities have fixed colours across the whole course: E field
blue, H field orange, power flow / Poynting vector aqua. Identity never depends on colour alone;
every figure also uses labels, legends and line styles. Signed fields use a diverging colormap,
magnitudes a sequential one. Light and dark mode follow the system setting and can be toggled.
Animations pause off-screen, respect `prefers-reduced-motion`, and every canvas and plot has an
ARIA description. Figures are designed to work down to 360 px width.

## Course material is not included

The lecture notes, slides and exercise notes are copyrighted by their authors and are **not**
part of this repository. No page images from them are used. The equations are cited by number
so that the pages can be read alongside your own copy of the Skriptum.

## Contributing

Corrections are especially welcome: a wrong sign, a misread index, or a figure that disagrees
with the lecture. Please cite the equation and page. Chapter-authoring rules (source fidelity,
notation, figure design, technical constraints and the checks to run) are in
[`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Citation

```bibtex
@software{wellenausbreitung_interaktiv,
  author = {fuchs-harry},
  title  = {Wellenausbreitung interaktiv: interactive visualizations for the TU Wien lecture Wave Propagation (389.232)},
  year   = {2026},
  url    = {https://github.com/fuchs-harry/wellenausbreitung-interaktiv}
}
```

## License

The source code is released under the [MIT License](./LICENSE). The license covers this
repository's code and text only, not the course material it refers to.
