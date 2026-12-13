# COSMOS · 13 December 2026

## Reopened Phase 01 · portrait-free angles

Open angles.html beside review.html. Grazing (8) and Inclined (9) use original GLSL with distinct projected apertures, opposing tilt and asymmetric illumination. Both omit the portrait. The archived asset matches the original SHA-256. The first pass showed a rear stripe across the shadow and excess light behind the name. Revised occlusion, larger noise-driven eddies, thinner arcs and a wider dark text area addressed these. Deflection fades to zero beyond 2.8 shadow radii. Scroll changes disk opening and tilt while ambient flow continues.

Three local headless Chrome runs per view and size, two-second pointer and scroll sweeps after warmup. Desktop 1440×900 DPR 1, mobile 390×844 DPR 2 with 4× CPU slowdown. Median of run p95 intervals in ms with ranges follows.

| View | Desktop | Mobile | Mobile median LCP |
|---|---|---|---|
| Grazing | 7.8 (7.8–8.3) | 12.2 (6.3–14.4) | 392 ms |
| Inclined | 6.4 (6.2–7.5) | 14.5 (10.3–15.5) | 492 ms |

All 12 runs had zero measured CLS and no callback gaps above 25 ms. Local files total under 12 KiB per study. See angles-bench.json for frame means, duration, heap samples and run values. Both passed 320px width, pointer, reversal, stable still, simulated context loss and end hash reload checks. Four recordings and 36 captures are local. Physical mobile GPU, Safari, network delivery and field metrics remain unverified.

Subjective rubric in originality, composition, motion, usability and performance order: Grazing 9/9/9/9/9 (9.0), Inclined 9/8/9/8/9 (8.6). Prefer Grazing for clearer type separation and shadow. Await owner review before integration.

## Phase 01 · Event Horizon lensing revision

Open lensing.html beside the earlier galleries. The new isolated lens.html uses a single WebGL2 fragment pass, seeded noise, curved upper and lower images, directional emission and a separately projected foreground disk. The shader uses pixel derivatives to suppress mobile aliasing. The Canvas2D fallback renders on demand. Original portrait, masks, typography and scroll controls are retained.

Three local Chrome runs per profile using the portrait protocol. Median p95 callback interval moved from 15.6 to 15.3 ms on desktop and 35.4 to 11.5 ms on 4× CPU-throttled mobile emulation. Refined ranges were 14.4–15.6 and 11.3–13.8 ms. Compare ID 6 in lens-bench.json to ID 7 in lens-refined.json. Physical phone GPU and battery cost remain open. Checks passed for 320px overflow, pointer response, scroll reversal, hash reload, stable reduced motion and simulated context loss. Review evidence includes 36 captures and four recordings. Owner selection pending.

## Phase 01 extension · portrait comparison

Open portraits.html beside the initial review gallery. Event Horizon uses procedural Canvas2D arcs, radius-dependent particle orbits, an artistic star deflection field and reversible scroll tilt. Crescent Bloom has a separate portrait treatment. Both use a byte-identical copy of the portfolio’s professional-800.jpg, a silhouette mask, cool grading, feathered shoulders and independent foreground movement. The original lab remains available.

The first comparison exposed rectangular shoulder edges and an opening in the rear ring. The revision feathers the portrait and interpolates the ring bend. Mobile uses lower particle and curve density and a DPR cap of one. Evidence includes 36 captures and four forward/reverse videos. Desktop and mobile checks used local Chrome files, three runs per profile, 1440×900 DPR 1 and 390×844 DPR 2 at 4× CPU slowdown. See portrait-initial.json, portrait-bench.json and portrait-settled.json for initial, optimized and warmed runs. IDs 4 and 5 identify Horizon and portrait Bloom respectively.

Median warmed p95 frame intervals were 17.5 and 42.1 ms for Horizon, 14.5 and 25.0 ms for Bloom on desktop and mobile respectively. Horizon missed the mobile target in all three warmed runs. One earlier desktop startup sample stalled for over two seconds. Bloom is the lower-cost portrait study. Keep Horizon experimental pending further mobile optimization and real-device review. No integration approved.

Phase 00 approved at 184fd8d. Phase 01 delivered for owner review. Phase 02 awaits selection. Local evidence is linked in the PolPol cosmos handoff. The lab runs from its own index.html, outside the production build. No dependencies added.

## Review

Subjective scores out of ten. Weights are 25%, 25%, 25%, 15%, 10%. Owner acceptance requires at least 8 overall and 7 per category.

| Study | Originality | Composition/type | Motion | Usability | Performance | Weighted |
|---|---:|---:|---:|---:|---:|---:|
| Crescent bloom | 8 | 9 | 9 | 9 | 9 | 8.75 |
| Umbra transit | 8 | 8 | 8 | 9 | 8 | 8.15 |
| Refracted corona | 9 | 8 | 9 | 8 | 7 | 8.40 |

Recommend Bloom. Its narrow blue light gives the name breathing room, and the receding disk remains legible against dust at the final checkpoint. The first pass lost most stars because glow drawing replaced the star fill. Restoring it and raising dust opacity brought back depth. Transit uses two Canvas2D disks to expose a moving amber crescent. Removing a blue lip made the occlusion cleaner, though the warm palette departs from the board and the crescent nearly vanishes mid-scroll. Corona combines a WebGL2 distance field with curved Canvas2D star positions. Faster radial falloff reduced contour repetition around the title. The violet interference pattern is expressive but can draw attention from the identity.

The three studies share a seeded procedural sky, angular rim rays, cached gas, damped pointer input, scroll velocity trails, and a heading that contracts while its italic second line shifts. The board informed composition only. All graphics are generated locally. Typography uses installed Times New Roman, Georgia and Arial with generic fallbacks. No font or third-party imagery redistributed. A broader open-font audition remains pending. The lab links to the existing public projects and contact anchors.

## Benchmarks

Three headless Chrome runs per study and viewport. Windows i7-13700HX host, Intel UHD and RTX 4060 Laptop GPU available, active adapter and power mode unverified. 1440×900 DPR 1 native CPU, 390×844 DPR 2 with animated resolution capped at 1.5 and 4× CPU slowdown. Local files without network simulation. Two-second forward/reverse sine sweep with synthetic pointer input. Some verification tasks overlapped the benchmark. Values below are medians of per-run mean, median and p95 callback intervals in milliseconds, followed by the p95 range. Data includes elapsed time, approximate JS heap samples, visibility and >25 ms share in bench.json.

| Study | Desktop | Mobile | Mobile LCP median (range), ms |
|---|---|---|---|
| Bloom | 6.07 / 6.1 / 6.5 (6.4–6.6) | 12.45 / 12.1 / 18.3 (18.2–18.4) | 1032 (296–1196) |
| Transit | 6.86 / 6.1 / 12.1 (6.3–12.2) | 10.06 / 12 / 18.1 (12.4–24.2) | 936 (344–1144) |
| Corona | 6.18 / 6.1 / 6.5 (6.3–6.8) | 6.93 / 6.1 / 12.2 (6.2–30.2) | 1288 (688–1428) |

All measured CLS values were zero. Corona exceeded 25 ms at p95 in one mobile run with about 5% long intervals. Treat callback cadence as a lab proxy. The Phase 00 2.71 s mobile LCP included network throttling and the entire portfolio. These local measurements cannot establish a production improvement.

## Checks and outstanding gates

Build, lint and 34 existing unit tests passed. The isolated build restored baseline JS and CSS hashes. Browser checks at 320px covered pointer state and pixel change, full progress and reverse, stable motion-off pixels, overflow and forced WebGL loss. Gallery includes desktop/mobile videos and five checkpoints plus stills at all three widths. Recordings are scripted smooth scroll with pointer movement. Actual device touch, Safari, manual zoom and contrast review, Lighthouse, field INP, GPU memory, and deployed CSP remain open. Recheck these before release. Owner chooses the direction before any integration.

Learning summary for review — a single normalized scroll position makes reverse motion predictable. Comparing frame-time ranges exposed a slow Corona run that the median alone concealed.

## Final Phase 01 approval

- Status: APPROVED.
- Selected hero: Event Horizon — Grazing.
- Portrait removed from the redesigned portfolio.
- Original portrait asset preserved.
- Approved palette: deep black, midnight blue, warm ivory and amber.
- Original procedural GLSL graphics retained.
- No 3D models or static black hole backgrounds.
- Existing portfolio content and production deployment preserved.
- Physical-device performance and Safari verification remain outstanding.
- Phase 02 authorized: design system and animation architecture.
